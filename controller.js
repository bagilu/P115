"use strict";

const cfg = window.P115_CONFIG;
const controllerStatus = document.querySelector("#controllerStatus");
const controllerBadge = document.querySelector("#controllerBadge");
const remoteShutterButton = document.querySelector("#remoteShutterButton");
const captureResult = document.querySelector("#captureResult");
const controllerRoomCode = document.querySelector("#controllerRoomCode");
const remotePhotoCount = document.querySelector("#remotePhotoCount");
const disconnectButton = document.querySelector("#disconnectButton");
const controllerConnectionPath = document.querySelector("#controllerConnectionPath");
const previewPanel = document.querySelector("#previewPanel");
const remotePreviewVideo = document.querySelector("#remotePreviewVideo");
const previewPlaceholder = document.querySelector("#previewPlaceholder");
const previewButton = document.querySelector("#previewButton");
const extendPreviewButton = document.querySelector("#extendPreviewButton");
const previewCountdown = document.querySelector("#previewCountdown");
const intervalSecondsInput = document.querySelector("#intervalSeconds");
const intervalCountInput = document.querySelector("#intervalCount");
const startIntervalButton = document.querySelector("#startIntervalButton");
const stopIntervalButton = document.querySelector("#stopIntervalButton");
const intervalProgressPanel = document.querySelector("#intervalProgressPanel");
const intervalProgressText = document.querySelector("#intervalProgressText");
const intervalCountdownText = document.querySelector("#intervalCountdownText");
const intervalPresetButtons = [...document.querySelectorAll(".interval-preset")];

const params = new URLSearchParams(location.search);
const roomId = params.get("room")?.toUpperCase() || "";
const roomToken = params.get("token") || "";
const controllerId = sessionStorage.getItem(`P115-controller-${roomId}`) || crypto.randomUUID?.() || randomHex(16);
sessionStorage.setItem(`P115-controller-${roomId}`, controllerId);
const forceRelay = params.get("relay") === "1";
let supabaseClient = null;
let signalChannel = null;
let peerConnection = null;
let controlChannel = null;
let remoteDescriptionReady = false;
let pendingIceCandidates = [];
let capturePending = false;
let activeIceConfig = null;
let heartbeatTimer = null;
let previewCountdownTimer = null;
let previewExpiresAt = 0;
let intervalActive = false;
let intervalNextAt = 0;
let intervalCountdownTimer = null;

function randomHex(bytes) {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (v) => v.toString(16).padStart(2, "0")).join("");
}
function isConfigured() {
  return cfg?.SUPABASE_URL && cfg?.SUPABASE_PUBLISHABLE_KEY && !cfg.SUPABASE_URL.includes("YOUR_") && !cfg.SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");
}
function setState(message, badgeText, badgeClass) {
  controllerStatus.textContent = message;
  controllerBadge.textContent = badgeText;
  controllerBadge.className = `badge ${badgeClass}`;
}
function setCaptureMessage(message, kind = "normal") {
  captureResult.textContent = message;
  captureResult.className = "capture-result";
  if (["success", "error"].includes(kind)) captureResult.classList.add(kind);
}
async function callRoomApi(action, extra = {}) {
  const response=await fetch(`${cfg.SUPABASE_URL}/functions/v1/${cfg.ROOM_FUNCTION_NAME}`,{method:"POST",headers:{"Content-Type":"application/json","apikey":cfg.SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({action,roomId,token:roomToken,controllerId,...extra})});
  const body=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(body.error||`房間服務回應 ${response.status}`);
  return body;
}
function startHeartbeat(){clearInterval(heartbeatTimer);heartbeatTimer=setInterval(()=>callRoomApi("heartbeat").catch(console.warn),10000)}
async function broadcast(event, payload) {
  if (!signalChannel) return;
  await signalChannel.send({ type: "broadcast", event, payload });
}
async function connect() {
  controllerRoomCode.textContent = roomId || "無效";
  if (!roomId || !roomToken) {
    setState("QR Code 缺少房間或配對資訊。", "無效連結", "badge-error");
    return;
  }
  if (!isConfigured()) {
    setState("網站尚未設定 Supabase。", "設定不足", "badge-error");
    return;
  }
  supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_PUBLISHABLE_KEY);
  signalChannel = supabaseClient.channel(`p115:${roomId}`, { config: { broadcast: { self: false } } });
  signalChannel
    .on("broadcast", { event: "join-accepted" }, handleJoinAccepted)
    .on("broadcast", { event: "join-rejected" }, handleJoinRejected)
    .on("broadcast", { event: "offer" }, handleOffer)
    .on("broadcast", { event: "ice-candidate" }, handleRemoteIceCandidate)
    .on("broadcast", { event: "room-closed" }, handleRoomClosed)
    .subscribe(async (status, error) => {
      if (status === "SUBSCRIBED") {
        setState("正在驗證短效房間並取得控制權……", "加入中", "badge-waiting");
        try { await callRoomApi("claim"); } catch(error) { setState(error.message==="occupied"?"此拍攝機已有其他控制手機連線。":`無法加入：${error.message}`,"無法加入","badge-error"); return; }
        await broadcast("join-request", { token: roomToken, controllerId });
      } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
        setState(`Realtime 連線失敗${error?.message ? `：${error.message}` : ""}`, "錯誤", "badge-error");
      }
    });
}
function handleJoinAccepted(message) {
  if (message.payload?.target !== controllerId) return;
  setState("A 已接受配對，正在建立 WebRTC 連線。", "連線中", "badge-waiting");
  disconnectButton.disabled = false;
}
function handleJoinRejected(message) {
  if (message.payload?.target !== controllerId) return;
  setState(message.payload.reason === "occupied" ? "此拍攝機已有其他控制手機連線。" : "配對遭拒。", "無法加入", "badge-error");
}
async function handleOffer(message) {
  const payload = message.payload || {};
  if (payload.target !== controllerId) return;
  cleanupPeerConnection();
  remoteDescriptionReady = false;
  pendingIceCandidates = [];
  activeIceConfig = await window.P115WebRTC.getIceConfiguration({ roomId, token: roomToken, role: "controller", forceRelay });
  peerConnection = new RTCPeerConnection({ iceServers: activeIceConfig.iceServers, iceTransportPolicy: activeIceConfig.iceTransportPolicy });
  if (activeIceConfig.warning) setCaptureMessage(`TURN 取得失敗，暫以 STUN 測試：${activeIceConfig.warning}`);
  peerConnection.onicecandidate = (event) => {
    if (event.candidate) broadcast("ice-candidate", { target: roomId, from: "controller", candidate: event.candidate.toJSON() });
  };
  peerConnection.ondatachannel = (event) => {
    controlChannel = event.channel;
    configureControlChannel(controlChannel);
  };
  peerConnection.ontrack = (event) => {
    const [stream] = event.streams;
    remotePreviewVideo.srcObject = stream || new MediaStream([event.track]);
    remotePreviewVideo.play().catch(() => {});
  };
  peerConnection.onconnectionstatechange = () => {
    const state = peerConnection?.connectionState;
    if (state === "connected") {
      setState("遠端快門已連線。", "已連線", "badge-connected");
      startHeartbeat();
      updateConnectionPath();
    }
    else if (["failed", "disconnected"].includes(state)) {
      setState("WebRTC 連線中斷。", "中斷", "badge-error");
      remoteShutterButton.disabled = true;
    }
  };
  await peerConnection.setRemoteDescription(payload.description);
  remoteDescriptionReady = true;
  for (const candidate of pendingIceCandidates.splice(0)) await peerConnection.addIceCandidate(candidate);
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  await broadcast("answer", { target: roomId, description: peerConnection.localDescription });
}
function configureControlChannel(channel) {
  channel.onopen = () => {
    remoteShutterButton.disabled = false;
    previewButton.disabled = false;
    startIntervalButton.disabled = false;
    setCaptureMessage("可以開始遠端拍攝");
    setState("遠端快門已連線。", "已連線", "badge-connected");
  };
  channel.onmessage = (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.type === "camera-ready") {
      remotePhotoCount.textContent = String(msg.photoCount || 0);
    } else if (msg.type === "connection-path") {
      controllerConnectionPath.textContent = msg.label || "已連線";
    } else if (msg.type === "preview-state") {
      updatePreviewState(Boolean(msg.active), Number(msg.expiresAt || 0));
    } else if (msg.type === "preview-error") {
      updatePreviewState(false, 0);
      setCaptureMessage(`預覽失敗：${msg.message || "未知錯誤"}`, "error");
    } else if (msg.type === "interval-state") {
      updateIntervalState(Boolean(msg.active), msg);
    } else if (msg.type === "interval-progress") {
      remotePhotoCount.textContent = String(msg.photoCount || remotePhotoCount.textContent);
      updateIntervalProgress(Number(msg.completed || 0), Number(msg.total || 0));
      setCaptureMessage(`間隔拍攝｜已完成 ${msg.completed} / ${msg.total} 張`, "success");
    } else if (msg.type === "interval-error") {
      updateIntervalState(false, msg);
      setCaptureMessage(`間隔拍攝失敗：${msg.message || "未知錯誤"}`, "error");
    } else if (msg.type === "capture-result") {
      capturePending = false;
      remoteShutterButton.disabled = false;
      if (msg.success) {
        remotePhotoCount.textContent = String(msg.photoCount);
        setCaptureMessage(`拍攝成功｜第 ${msg.photoCount} 張｜${msg.width} × ${msg.height}`, "success");
      } else {
        setCaptureMessage(`拍攝失敗：${msg.message || "未知錯誤"}`, "error");
      }
    }
  };
  channel.onclose = () => {
    remoteShutterButton.disabled = true;
    setState("DataChannel 已關閉。", "中斷", "badge-error");
  };
}
function readIntervalSettings() {
  const intervalSeconds = Math.round(Number(intervalSecondsInput.value));
  const count = Math.round(Number(intervalCountInput.value));
  if (!Number.isFinite(intervalSeconds) || intervalSeconds < 5 || intervalSeconds > 3600) throw new Error("間隔須為 5～3600 秒");
  if (!Number.isFinite(count) || count < 2 || count > 100) throw new Error("張數須為 2～100 張");
  return { intervalSeconds, count };
}
function startIntervalCaptureRemote() {
  if (controlChannel?.readyState !== "open" || intervalActive) return;
  try {
    const settings = readIntervalSettings();
    const requestId = crypto.randomUUID?.() || randomHex(12);
    controlChannel.send(JSON.stringify({ type: "interval-start", requestId, ...settings }));
    startIntervalButton.disabled = true;
    setCaptureMessage(`已送出間隔拍攝設定：每 ${settings.intervalSeconds} 秒，共 ${settings.count} 張。第一張將在 ${settings.intervalSeconds} 秒後拍攝。`);
  } catch (error) {
    setCaptureMessage(error.message, "error");
  }
}
function stopIntervalCaptureRemote() {
  if (controlChannel?.readyState !== "open") return;
  controlChannel.send(JSON.stringify({ type: "interval-stop" }));
  stopIntervalButton.disabled = true;
  setCaptureMessage("已送出停止間隔拍攝指令……");
}
function updateIntervalProgress(completed, total) {
  intervalProgressText.textContent = `${completed} / ${total} 張`;
}
function updateIntervalState(active, msg = {}) {
  intervalActive = active;
  clearInterval(intervalCountdownTimer);
  intervalCountdownTimer = null;
  startIntervalButton.classList.toggle("hidden", active);
  stopIntervalButton.classList.toggle("hidden", !active);
  startIntervalButton.disabled = active || controlChannel?.readyState !== "open";
  stopIntervalButton.disabled = !active;
  intervalProgressPanel.classList.toggle("hidden", !active && !Number(msg.completed));
  const completed = Number(msg.completed || 0), total = Number(msg.total || 0);
  updateIntervalProgress(completed, total);
  intervalNextAt = active ? Number(msg.nextAt || 0) : 0;
  if (!active) {
    intervalCountdownText.textContent = msg.reason === "completed" ? "間隔拍攝已完成" : "間隔拍攝已停止";
    return;
  }
  intervalProgressPanel.classList.remove("hidden");
  const tick = () => {
    const left = Math.max(0, Math.ceil((intervalNextAt - Date.now()) / 1000));
    intervalCountdownText.textContent = `下一張：${left} 秒後`;
  };
  tick();
  intervalCountdownTimer = setInterval(tick, 250);
}

function sendPreviewRequest(type) {
  if (controlChannel?.readyState !== "open") return;
  controlChannel.send(JSON.stringify({ type }));
  if (type === "preview-start") {
    previewButton.disabled = true;
    setCaptureMessage("正在啟動 10 秒預覽……");
  }
}
function updatePreviewState(active, expiresAt) {
  clearInterval(previewCountdownTimer);
  previewCountdownTimer = null;
  previewExpiresAt = active ? expiresAt : 0;
  previewPanel.classList.toggle("preview-active", active);
  previewPlaceholder.classList.toggle("hidden", active);
  remotePreviewVideo.classList.toggle("hidden", !active);
  previewButton.classList.toggle("hidden", active);
  extendPreviewButton.classList.toggle("hidden", !active);
  previewButton.disabled = controlChannel?.readyState !== "open";
  extendPreviewButton.disabled = !active;
  if (!active) {
    previewCountdown.textContent = "";
    remotePreviewVideo.pause();
    setCaptureMessage("即時預覽已結束；遠端快門仍可使用");
    return;
  }
  const tick = () => {
    const left = Math.max(0, Math.ceil((previewExpiresAt - Date.now()) / 1000));
    previewCountdown.textContent = `剩餘 ${left} 秒`;
    if (left <= 0) {
      clearInterval(previewCountdownTimer);
      previewCountdownTimer = null;
    }
  };
  tick();
  previewCountdownTimer = setInterval(tick, 250);
  setCaptureMessage("即時預覽中；可直接按下快門");
}
async function handleRemoteIceCandidate(message) {
  const payload = message.payload || {};
  if (payload.target !== controllerId || payload.from !== "camera") return;
  const candidate = new RTCIceCandidate(payload.candidate);
  if (peerConnection && remoteDescriptionReady) await peerConnection.addIceCandidate(candidate);
  else pendingIceCandidates.push(candidate);
}
function sendCapture() {
  if (capturePending || controlChannel?.readyState !== "open") return;
  capturePending = true;
  remoteShutterButton.disabled = true;
  const requestId = crypto.randomUUID?.() || randomHex(12);
  controlChannel.send(JSON.stringify({ type: "capture", requestId, requestedAt: Date.now() }));
  setCaptureMessage("已送出快門指令，等待 A 拍攝……");
  setTimeout(() => {
    if (!capturePending) return;
    capturePending = false;
    remoteShutterButton.disabled = false;
    setCaptureMessage("未收到拍攝結果，請確認 A 手機仍保持開啟。", "error");
  }, 10000);
}
function handleRoomClosed() {
  setState("A 已結束控制房間。", "房間關閉", "badge-error");
  setCaptureMessage("拍攝房間已結束");
  cleanupPeerConnection();
}
async function updateConnectionPath() {
  try {
    const result = await window.P115WebRTC.describeSelectedConnection(peerConnection);
    controllerConnectionPath.textContent = result.label;
  } catch {
    controllerConnectionPath.textContent = "已連線（偵測失敗）";
  }
}
function cleanupPeerConnection() {
  clearInterval(previewCountdownTimer);
  previewCountdownTimer = null;
  previewExpiresAt = 0;
  updatePreviewState(false, 0);
  remotePreviewVideo.srcObject = null;
  try { controlChannel?.close(); } catch {}
  try { peerConnection?.close(); } catch {}
  controlChannel = null;
  peerConnection = null;
  remoteDescriptionReady = false;
  pendingIceCandidates = [];
  remoteShutterButton.disabled = true;
  previewButton.disabled = true;
  extendPreviewButton.disabled = true;
  clearInterval(intervalCountdownTimer);
  intervalCountdownTimer = null;
  intervalActive = false;
  startIntervalButton.disabled = true;
  stopIntervalButton.disabled = true;
  stopIntervalButton.classList.add("hidden");
  startIntervalButton.classList.remove("hidden");
}
async function disconnect() {
  clearInterval(heartbeatTimer);
  try { await callRoomApi("release"); } catch {}
  try { await broadcast("controller-left", { controllerId }); } catch {}
  cleanupPeerConnection();
  if (signalChannel && supabaseClient) await supabaseClient.removeChannel(signalChannel);
  signalChannel = null;
  disconnectButton.disabled = true;
  setState("已中斷控制連線。", "已離線", "badge-idle");
  setCaptureMessage("可關閉此頁面");
}

remoteShutterButton.addEventListener("click", sendCapture);
previewButton.addEventListener("click", () => sendPreviewRequest("preview-start"));
extendPreviewButton.addEventListener("click", () => sendPreviewRequest("preview-extend"));
startIntervalButton.addEventListener("click", startIntervalCaptureRemote);
stopIntervalButton.addEventListener("click", stopIntervalCaptureRemote);
intervalPresetButtons.forEach((button) => button.addEventListener("click", () => { intervalSecondsInput.value = button.dataset.seconds; }));
disconnectButton.addEventListener("click", disconnect);
window.addEventListener("pagehide", disconnect);
connect();
