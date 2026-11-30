"use strict";

const cfg = window.P115_CONFIG;
const video = document.querySelector("#cameraVideo");
const canvas = document.querySelector("#captureCanvas");
const capturedPhoto = document.querySelector("#capturedPhoto");
const photoSection = document.querySelector("#photoSection");
const photoInfo = document.querySelector("#photoInfo");
const statusText = document.querySelector("#statusText");
const cameraPlaceholder = document.querySelector("#cameraPlaceholder");
const flashOverlay = document.querySelector("#flashOverlay");
const startCameraButton = document.querySelector("#startCameraButton");
const stopCameraButton = document.querySelector("#stopCameraButton");
const switchCameraButton = document.querySelector("#switchCameraButton");
const captureButton = document.querySelector("#captureButton");
const discardButton = document.querySelector("#discardButton");
const downloadLink = document.querySelector("#downloadLink");
const createRoomButton = document.querySelector("#createRoomButton");
const closeRoomButton = document.querySelector("#closeRoomButton");
const copyLinkButton = document.querySelector("#copyLinkButton");
const roomIdlePanel = document.querySelector("#roomIdlePanel");
const roomActivePanel = document.querySelector("#roomActivePanel");
const roomStatus = document.querySelector("#roomStatus");
const connectionTitle = document.querySelector("#connection-title");
const connectionBadge = document.querySelector("#connectionBadge");
const qrCodeElement = document.querySelector("#qrCode");
const roomCodeElement = document.querySelector("#roomCode");
const joinHint = document.querySelector("#joinHint");
const forceTurnToggle = document.querySelector("#forceTurnToggle");
const forceTurnRow = document.querySelector("#forceTurnRow");
const connectionPath = document.querySelector("#connectionPath");
const roomCountdown = document.querySelector("#roomCountdown");
const autoSaveToggle = document.querySelector("#autoSaveToggle");
const intervalStatusPanel = document.querySelector("#intervalStatusPanel");
const intervalCameraProgress = document.querySelector("#intervalCameraProgress");
const intervalCameraCountdown = document.querySelector("#intervalCameraCountdown");
const stopIntervalCameraButton = document.querySelector("#stopIntervalCameraButton");

let mediaStream = null;
let facingMode = "environment";
let photoObjectUrl = null;
let photoCount = 0;
let supabaseClient = null;
let signalChannel = null;
let peerConnection = null;
let controlChannel = null;
let roomId = null;
let roomToken = null;
let controllerId = null;
let controllerUrl = null;
let remoteDescriptionReady = false;
let pendingIceCandidates = [];
let forceRelay = false;
let activeIceConfig = null;
let roomExpiresAt = null;
let countdownTimer = null;
let heartbeatTimer = null;
let previewSender = null;
let previewExpiresAt = 0;
let previewTimer = null;
let previewPrimed = false;
let intervalCaptureActive = false;
let intervalCaptureTimer = null;
let intervalUiTimer = null;
let intervalCapturePlan = null;
let autoSetupRunning = false;

function isConfigured() {
  return cfg?.SUPABASE_URL && cfg?.SUPABASE_PUBLISHABLE_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR_") && !cfg.SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");
}

function setStatus(message, kind = "normal") {
  statusText.textContent = message;
  statusText.className = "status";
  if (["success", "error"].includes(kind)) statusText.classList.add(kind);
}
function setRoomState(message, badgeText, badgeClass) {
  roomStatus.textContent = message;
  connectionBadge.textContent = badgeText;
  connectionBadge.className = `badge ${badgeClass}`;
}
function updateControls(cameraActive) {
  if (startCameraButton) startCameraButton.disabled = cameraActive;
  stopCameraButton.disabled = !cameraActive;
  switchCameraButton.disabled = !cameraActive;
  captureButton.disabled = !cameraActive;
  createRoomButton.disabled = !isConfigured() || Boolean(signalChannel);
}
function stopMediaTracks() {
  if (!mediaStream) return;
  mediaStream.getTracks().forEach((track) => track.stop());
  mediaStream = null;
  video.srcObject = null;
}
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setStatus("此瀏覽器不支援網頁相機，或目前不是 HTTPS 安全連線。", "error");
    return;
  }
  setStatus("正在啟動相機……");
  if (startCameraButton) startCameraButton.disabled = true;
  stopMediaTracks();
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } }
    });
    video.srcObject = mediaStream;
    await video.play();
    const settings = mediaStream.getVideoTracks()[0]?.getSettings?.() ?? {};
    cameraPlaceholder.classList.add("hidden");
    updateControls(true);
    setStatus(`相機已啟動${settings.width && settings.height ? `｜${settings.width} × ${settings.height}` : ""}`, "success");
  } catch (error) {
    updateControls(false);
    cameraPlaceholder.classList.remove("hidden");
    setStatus(humanizeCameraError(error), "error");
    console.error(error);
  }
}
function stopCamera() {
  stopIntervalCapture("camera-stopped");
  closeRoom();
  stopMediaTracks();
  updateControls(false);
  cameraPlaceholder.classList.remove("hidden");
  setStatus("相機已關閉");
}
async function switchCamera() {
  facingMode = facingMode === "environment" ? "user" : "environment";
  await startCamera();
}
function humanizeCameraError(error) {
  const messages = {
    NotAllowedError: "未取得相機權限。請在瀏覽器網站設定中允許使用相機。",
    NotFoundError: "找不到可用的相機。",
    NotReadableError: "相機可能正被其他 App 使用，請關閉後再試。",
    OverconstrainedError: "裝置無法符合指定的相機條件。",
    SecurityError: "瀏覽器安全設定阻止了相機存取。"
  };
  return messages[error?.name] || `無法啟動相機${error?.message ? `：${error.message}` : ""}`;
}
function flashViewfinder() {
  flashOverlay.classList.remove("active");
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add("active");
}
function createPhotoFilename() {
  const now = new Date();
  const pad = (v) => String(v).padStart(2, "0");
  return `P115_RemoteShot_${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.jpg`;
}
function triggerPhotoDownload(url, filename) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
async function capturePhoto(source = "local", requestId = null) {
  if (!mediaStream || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) throw new Error("相機畫面尚未準備完成");
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) throw new Error("無法取得相機畫面尺寸");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("瀏覽器無法建立影像畫布");
  context.drawImage(video, 0, 0, width, height);
  flashViewfinder();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("照片轉換失敗");
  if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
  photoObjectUrl = URL.createObjectURL(blob);
  const filename = createPhotoFilename();
  capturedPhoto.src = photoObjectUrl;
  downloadLink.href = photoObjectUrl;
  downloadLink.download = filename;
  photoCount += 1;
  const sizeKb = Math.round(blob.size / 1024);
  const sourceLabel = source === "remote" ? "遠端快門" : source === "interval" ? "間隔拍攝" : "本機快門";
  photoInfo.textContent = `第 ${photoCount} 張｜${width} × ${height}｜約 ${sizeKb.toLocaleString()} KB｜${sourceLabel}`;
  photoSection.classList.remove("hidden");
  setStatus("拍攝成功", "success");
  if (autoSaveToggle?.checked) {
    try {
      triggerPhotoDownload(photoObjectUrl, filename);
      photoInfo.textContent += "｜已要求自動下載";
    } catch (error) {
      console.warn("自動下載失敗", error);
      photoInfo.textContent += "｜自動下載未完成，請按下載 JPG";
    }
  }
  if (source === "local") photoSection.scrollIntoView({ behavior: "smooth", block: "start" });
  if (requestId) sendControl({ type: "capture-result", requestId, success: true, photoCount, width, height });
  return { photoCount, width, height };
}
function discardPhoto() {
  if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
  photoObjectUrl = null;
  capturedPhoto.removeAttribute("src");
  downloadLink.removeAttribute("href");
  photoSection.classList.add("hidden");
}
function randomHex(bytes = 16) {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  return Array.from(values, (v) => v.toString(16).padStart(2, "0")).join("");
}
function getControllerBaseUrl() {
  if (cfg.CONTROLLER_BASE_URL) return cfg.CONTROLLER_BASE_URL;
  return new URL("controller.html", window.location.href).href;
}
async function callRoomApi(action, extra = {}) {
  const url = `${cfg.SUPABASE_URL}/functions/v1/${cfg.ROOM_FUNCTION_NAME}`;
  const response = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","apikey":cfg.SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({action,roomId,token:roomToken,...extra})});
  const body=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(body.error||`房間服務回應 ${response.status}`);
  return body;
}
function startCountdown(){clearInterval(countdownTimer);const update=()=>{if(!roomExpiresAt||!roomCountdown)return;const left=Math.max(0,new Date(roomExpiresAt).getTime()-Date.now());const s=Math.ceil(left/1000);roomCountdown.textContent=`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;if(left<=0){clearInterval(countdownTimer);if(!controllerId)joinHint.textContent="QR Code 已失效，請結束後重新建立房間。";}};update();countdownTimer=setInterval(update,1000)}
function startHeartbeat(){clearInterval(heartbeatTimer);heartbeatTimer=setInterval(()=>{if(roomId&&roomToken&&controllerId)callRoomApi("heartbeat",{controllerId}).catch(console.warn)},10000)}
async function broadcast(event, payload) {
  if (!signalChannel) return;
  await signalChannel.send({ type: "broadcast", event, payload });
}
async function createRoom() {
  forceRelay = Boolean(cfg.ENABLE_FORCE_TURN_TEST && forceTurnToggle?.checked);
  connectionPath.textContent = forceRelay ? "等待 TURN 中繼" : "等待連線";
  if (!isConfigured()) {
    setRoomState("請先在 config.js 填入 Supabase URL 與 Publishable／anon key。", "設定不足", "badge-error");
    return;
  }
  createRoomButton.disabled = true;
  controllerId = null;
  try { const created = await callRoomApi("create", { forceTurn: forceRelay }); roomId=created.roomId; roomToken=created.token; roomExpiresAt=created.expiresAt; startCountdown(); }
  catch(error){ setRoomState(`建立房間失敗：${error.message}`,"錯誤","badge-error"); createRoomButton.disabled=false; return; }
  supabaseClient ||= window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_PUBLISHABLE_KEY);
  signalChannel = supabaseClient.channel(`p115:${roomId}`, { config: { broadcast: { self: false } } });
  signalChannel
    .on("broadcast", { event: "join-request" }, handleJoinRequest)
    .on("broadcast", { event: "answer" }, handleAnswer)
    .on("broadcast", { event: "ice-candidate" }, handleRemoteIceCandidate)
    .on("broadcast", { event: "controller-left" }, handleControllerLeft)
    .subscribe((status, error) => {
      if (status === "SUBSCRIBED") showRoom();
      if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
        setRoomState(`Realtime 連線失敗${error?.message ? `：${error.message}` : ""}`, "錯誤", "badge-error");
        createRoomButton.disabled = false;
      }
    });
  setRoomState("正在建立 Supabase Realtime 房間……", "建立中", "badge-waiting");
}
function showRoom() {
  controllerUrl = new URL(getControllerBaseUrl());
  controllerUrl.searchParams.set("room", roomId);
  controllerUrl.searchParams.set("token", roomToken);
  controllerUrl.searchParams.set("relay", forceRelay ? "1" : "0");
  controllerUrl.searchParams.set("lang", window.P115_I18N?.currentLang || "zh-TW");
  qrCodeElement.replaceChildren();
  new QRCode(qrCodeElement, { text: controllerUrl.href, width: 180, height: 180, correctLevel: QRCode.CorrectLevel.M });
  roomCodeElement.textContent = roomId;
  roomIdlePanel.classList.add("hidden");
  roomActivePanel.classList.remove("hidden");
  if (connectionTitle) connectionTitle.textContent = "鏡頭端已設定";
  setRoomState("QR Code 已顯示，等待遙控端掃描。", "等待掃描", "badge-waiting");
  updateControls(Boolean(mediaStream));
}
async function handleJoinRequest(message) {
  const payload = message.payload || {};
  if (payload.token !== roomToken) return;
  if (controllerId && controllerId !== payload.controllerId) {
    await broadcast("join-rejected", { target: payload.controllerId, reason: "occupied" });
    return;
  }
  try { await callRoomApi("heartbeat", { controllerId: payload.controllerId }); } catch(error) { await broadcast("join-rejected", { target: payload.controllerId, reason: error.message }); return; }
  controllerId = payload.controllerId;
  startHeartbeat();
  joinHint.textContent = "遙控端已加入，正在建立 WebRTC DataChannel……";
  setRoomState("遙控端已加入，正在建立點對點連線。", "連線中", "badge-waiting");
  await broadcast("join-accepted", { target: controllerId, cameraId: roomId });
  await startPeerConnection();
}
async function startPeerConnection() {
  cleanupPeerConnection();
  remoteDescriptionReady = false;
  pendingIceCandidates = [];
  activeIceConfig = await window.P115WebRTC.getIceConfiguration({ roomId, token: roomToken, role: "camera", forceRelay });
  peerConnection = new RTCPeerConnection({ iceServers: activeIceConfig.iceServers, iceTransportPolicy: activeIceConfig.iceTransportPolicy });
  // 以實際相機 track 建立 video m-line，確保控制端能建立 receiver。
  // 連線完成後立即移除 track；之後只在 10 秒預覽期間重新掛載。
  const cameraTrack = mediaStream?.getVideoTracks?.()[0];
  if (!cameraTrack) throw new Error("相機影像尚未準備完成");
  const previewTransceiver = peerConnection.addTransceiver(cameraTrack, { direction: "sendonly" });
  previewSender = previewTransceiver.sender;
  previewPrimed = true;
  if (activeIceConfig.warning) joinHint.textContent = `TURN 取得失敗，暫以 STUN 測試：${activeIceConfig.warning}`;
  peerConnection.onicecandidate = (event) => {
    if (event.candidate) broadcast("ice-candidate", { target: controllerId, from: "camera", candidate: event.candidate.toJSON() });
  };
  peerConnection.onconnectionstatechange = () => {
    const state = peerConnection?.connectionState;
    if (state === "connected") {
      setRoomState("遠端快門已連線。", "已連線", "badge-connected");
      joinHint.textContent = "遙控端現在可以按下遠端快門。";
      updateConnectionPath();
      if (previewPrimed) {
        previewPrimed = false;
        setTimeout(() => { previewSender?.replaceTrack(null).catch(console.warn); }, 500);
      }
    } else if (["failed", "disconnected"].includes(state)) {
      setRoomState("WebRTC 連線中斷，等待重新連線。", "中斷", "badge-error");
    }
  };
  controlChannel = peerConnection.createDataChannel("camera-control", { ordered: true });
  configureControlChannel(controlChannel);
  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  await broadcast("offer", { target: controllerId, description: peerConnection.localDescription });
}
function configureControlChannel(channel) {
  channel.onopen = () => sendControl({ type: "camera-ready", photoCount });
  channel.onmessage = async (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.type === "capture") {
      try {
        await capturePhoto("remote", msg.requestId);
      } catch (error) {
        sendControl({ type: "capture-result", requestId: msg.requestId, success: false, message: error.message });
      }
    } else if (msg.type === "interval-start") {
      await startIntervalCapture(msg);
    } else if (msg.type === "interval-stop") {
      stopIntervalCapture("remote-stop");
    } else if (msg.type === "preview-start") {
      await startTimedPreview();
    } else if (msg.type === "preview-extend") {
      extendTimedPreview();
    } else if (msg.type === "ping") {
      sendControl({ type: "pong", at: Date.now() });
    }
  };
  channel.onclose = () => setRoomState("DataChannel 已關閉。", "中斷", "badge-error");
}
function normalizeIntervalSettings(intervalSeconds, count) {
  const seconds = Math.round(Number(intervalSeconds));
  const shots = Math.round(Number(count));
  if (!Number.isFinite(seconds) || seconds < 5 || seconds > 3600) throw new Error("拍攝間隔必須介於 5～3600 秒");
  if (!Number.isFinite(shots) || shots < 2 || shots > 100) throw new Error("拍攝張數必須介於 2～100 張");
  return { seconds, shots };
}
async function startIntervalCapture(msg) {
  try {
    if (intervalCaptureActive) throw new Error("已有一組間隔拍攝正在進行");
    if (!mediaStream || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) throw new Error("拍攝端相機尚未準備完成");
    const { seconds, shots } = normalizeIntervalSettings(msg.intervalSeconds, msg.count);
    intervalCaptureActive = true;
    intervalCapturePlan = { requestId: msg.requestId || null, intervalSeconds: seconds, total: shots, completed: 0, nextAt: Date.now() + seconds * 1000 };
    intervalStatusPanel?.classList.remove("hidden");
    updateIntervalCameraUi();
    startIntervalUiTimer();
    sendControl({ type: "interval-state", active: true, intervalSeconds: seconds, total: shots, completed: 0, nextAt: intervalCapturePlan.nextAt });
    scheduleNextIntervalShot();
  } catch (error) {
    sendControl({ type: "interval-error", message: error?.message || "無法啟動間隔拍攝" });
  }
}
function scheduleNextIntervalShot() {
  clearTimeout(intervalCaptureTimer);
  if (!intervalCaptureActive || !intervalCapturePlan) return;
  const delay = Math.max(0, intervalCapturePlan.nextAt - Date.now());
  intervalCaptureTimer = setTimeout(runIntervalShot, delay);
}
async function runIntervalShot() {
  if (!intervalCaptureActive || !intervalCapturePlan) return;
  try {
    const result = await capturePhoto("interval");
    intervalCapturePlan.completed += 1;
    sendControl({
      type: "interval-progress",
      completed: intervalCapturePlan.completed,
      total: intervalCapturePlan.total,
      photoCount: result.photoCount,
      width: result.width,
      height: result.height
    });
    if (intervalCapturePlan.completed >= intervalCapturePlan.total) {
      stopIntervalCapture("completed");
      return;
    }
    intervalCapturePlan.nextAt += intervalCapturePlan.intervalSeconds * 1000;
    if (intervalCapturePlan.nextAt < Date.now() + 250) intervalCapturePlan.nextAt = Date.now() + intervalCapturePlan.intervalSeconds * 1000;
    sendControl({ type: "interval-state", active: true, intervalSeconds: intervalCapturePlan.intervalSeconds, total: intervalCapturePlan.total, completed: intervalCapturePlan.completed, nextAt: intervalCapturePlan.nextAt });
    updateIntervalCameraUi();
    scheduleNextIntervalShot();
  } catch (error) {
    sendControl({ type: "interval-error", message: error?.message || "間隔拍攝失敗" });
    stopIntervalCapture("error", false);
  }
}
function startIntervalUiTimer() {
  clearInterval(intervalUiTimer);
  intervalUiTimer = setInterval(updateIntervalCameraUi, 250);
}
function updateIntervalCameraUi() {
  if (!intervalCaptureActive || !intervalCapturePlan) return;
  if (intervalCameraProgress) intervalCameraProgress.textContent = `${intervalCapturePlan.completed} / ${intervalCapturePlan.total} 張`;
  if (intervalCameraCountdown) {
    const left = Math.max(0, Math.ceil((intervalCapturePlan.nextAt - Date.now()) / 1000));
    intervalCameraCountdown.textContent = `下一張：${left} 秒後｜每隔 ${intervalCapturePlan.intervalSeconds} 秒`;
  }
}
function stopIntervalCapture(reason = "local-stop", notify = true) {
  const snapshot = intervalCapturePlan ? { ...intervalCapturePlan } : null;
  clearTimeout(intervalCaptureTimer);
  clearInterval(intervalUiTimer);
  intervalCaptureTimer = null;
  intervalUiTimer = null;
  intervalCaptureActive = false;
  intervalCapturePlan = null;
  intervalStatusPanel?.classList.add("hidden");
  if (notify && snapshot) sendControl({ type: "interval-state", active: false, reason, completed: snapshot.completed, total: snapshot.total });
}

async function startTimedPreview() {
  if (!mediaStream || !previewSender) {
    sendControl({ type: "preview-error", message: "拍攝端相機尚未準備完成" });
    return;
  }
  const track = mediaStream.getVideoTracks()[0];
  if (!track || track.readyState !== "live") {
    sendControl({ type: "preview-error", message: "找不到可用的相機影像" });
    return;
  }
  try {
    await previewSender.replaceTrack(track);
    const seconds = Number(cfg.PREVIEW_DURATION_SECONDS) || 10;
    previewExpiresAt = Date.now() + seconds * 1000;
    sendControl({ type: "preview-state", active: true, expiresAt: previewExpiresAt });
    startPreviewTimer();
  } catch (error) {
    sendControl({ type: "preview-error", message: error?.message || "無法啟動即時預覽" });
  }
}
function extendTimedPreview() {
  if (!previewExpiresAt || !previewSender?.track) return;
  const seconds = Number(cfg.PREVIEW_DURATION_SECONDS) || 10;
  previewExpiresAt = Math.max(previewExpiresAt, Date.now()) + seconds * 1000;
  sendControl({ type: "preview-state", active: true, expiresAt: previewExpiresAt });
}
function startPreviewTimer() {
  clearInterval(previewTimer);
  previewTimer = setInterval(() => {
    if (!previewExpiresAt) return;
    if (Date.now() >= previewExpiresAt) stopTimedPreview();
  }, 250);
}
async function stopTimedPreview() {
  clearInterval(previewTimer);
  previewTimer = null;
  previewExpiresAt = 0;
  try { await previewSender?.replaceTrack(null); } catch (error) { console.warn(error); }
  sendControl({ type: "preview-state", active: false });
}
function sendControl(payload) {
  if (controlChannel?.readyState === "open") controlChannel.send(JSON.stringify(payload));
}
async function handleAnswer(message) {
  const payload = message.payload || {};
  if (payload.target !== roomId || !peerConnection) return;
  await peerConnection.setRemoteDescription(payload.description);
  remoteDescriptionReady = true;
  for (const candidate of pendingIceCandidates.splice(0)) await peerConnection.addIceCandidate(candidate);
}
async function handleRemoteIceCandidate(message) {
  const payload = message.payload || {};
  if (payload.target !== roomId || payload.from !== "controller" || !peerConnection) return;
  const candidate = new RTCIceCandidate(payload.candidate);
  if (remoteDescriptionReady) await peerConnection.addIceCandidate(candidate);
  else pendingIceCandidates.push(candidate);
}
function handleControllerLeft(message) {
  if (message.payload?.controllerId !== controllerId) return;
  controllerId = null;
  cleanupPeerConnection();
  clearInterval(heartbeatTimer);
  joinHint.textContent = "控制手機暫時離線，30 秒內保留同一裝置重連權。";
  setRoomState("等待原控制手機重新連線。", "重連中", "badge-waiting");
  setTimeout(() => { if (!controllerId && signalChannel) { joinHint.textContent = "重連期限已結束，可由遙控端重新掃描加入。"; setRoomState("配對仍有效，等待遙控端加入。", "等待掃描", "badge-waiting"); } }, 30000);
}
async function updateConnectionPath() {
  try {
    const result = await window.P115WebRTC.describeSelectedConnection(peerConnection);
    connectionPath.textContent = result.label;
    sendControl({ type: "connection-path", label: result.label, kind: result.kind });
  } catch (error) {
    connectionPath.textContent = "已連線（偵測失敗）";
  }
}
function cleanupPeerConnection() {
  stopIntervalCapture("connection-closed");
  clearInterval(previewTimer);
  previewTimer = null;
  previewExpiresAt = 0;
  try { previewSender?.replaceTrack(null); } catch {}
  previewSender = null;
  previewPrimed = false;
  try { controlChannel?.close(); } catch {}
  try { peerConnection?.close(); } catch {}
  controlChannel = null;
  peerConnection = null;
  remoteDescriptionReady = false;
  pendingIceCandidates = [];
}
async function closeRoom() {
  try { if(roomId&&roomToken) await callRoomApi("close"); } catch(error) { console.warn(error); }
  cleanupPeerConnection();
  if (signalChannel && supabaseClient) {
    try { await broadcast("room-closed", { roomId }); } catch {}
    await supabaseClient.removeChannel(signalChannel);
  }
  signalChannel = null;
  clearInterval(countdownTimer); clearInterval(heartbeatTimer); roomExpiresAt=null;
  roomId = null;
  roomToken = null;
  controllerId = null;
  controllerUrl = null;
  qrCodeElement.replaceChildren();
  roomActivePanel.classList.add("hidden");
  roomIdlePanel.classList.remove("hidden");
  if (connectionTitle) connectionTitle.textContent = "鏡頭端設定中";
  setRoomState("尚未建立配對", "未連線", "badge-idle");
  connectionPath.textContent = "尚未建立";
  updateControls(Boolean(mediaStream));
  if (createRoomButton) {
    createRoomButton.textContent = "重新建立配對";
    createRoomButton.classList.remove("hidden");
  }
}
async function copyControllerLink() {
  if (!controllerUrl) return;
  try {
    await navigator.clipboard.writeText(controllerUrl.href);
    joinHint.textContent = "遙控端連結已複製。";
  } catch {
    window.prompt("請複製遙控端連結：", controllerUrl.href);
  }
}

startCameraButton?.addEventListener("click", startCamera);
stopCameraButton.addEventListener("click", stopCamera);
switchCameraButton.addEventListener("click", switchCamera);
if (autoSaveToggle) {
  const savedPreference = localStorage.getItem("P115_AUTO_SAVE");
  autoSaveToggle.checked = savedPreference !== "0";
  autoSaveToggle.addEventListener("change", () => {
    localStorage.setItem("P115_AUTO_SAVE", autoSaveToggle.checked ? "1" : "0");
  });
}

captureButton.addEventListener("click", async () => { try { await capturePhoto("local"); } catch (e) { setStatus(e.message, "error"); } });
discardButton.addEventListener("click", discardPhoto);
stopIntervalCameraButton?.addEventListener("click", () => stopIntervalCapture("local-stop"));
async function prepareCameraAndCreateRoom() {
  if (autoSetupRunning || signalChannel) return;
  autoSetupRunning = true;
  createRoomButton?.classList.add("hidden");
  setRoomState("正在啟動相機並建立配對……", "啟動中", "badge-waiting");
  try {
    if (!mediaStream) {
      await startCamera();
      if (!mediaStream) {
        createRoomButton.textContent = "重新嘗試";
        createRoomButton.classList.remove("hidden");
        setRoomState("相機尚未啟動，請允許相機權限後重新嘗試。", "需要權限", "badge-error");
        return;
      }
    }
    await createRoom();
    if (!signalChannel) {
      createRoomButton.textContent = "重新嘗試";
      createRoomButton.classList.remove("hidden");
    }
  } finally {
    autoSetupRunning = false;
  }
}
createRoomButton.addEventListener("click", prepareCameraAndCreateRoom);
closeRoomButton.addEventListener("click", closeRoom);
if (forceTurnRow) {
  const debugMode = new URLSearchParams(location.search).get("debug") === "1";
  forceTurnRow.classList.toggle("hidden", !(cfg.ENABLE_FORCE_TURN_TEST && debugMode));
}

copyLinkButton.addEventListener("click", copyControllerLink);

if (!isConfigured()) {
  setRoomState("請先編輯 config.js，填入 Supabase 專案資訊。", "待設定", "badge-error");
  createRoomButton?.classList.remove("hidden");
} else {
  queueMicrotask(() => prepareCameraAndCreateRoom());
}
window.addEventListener("pagehide", () => { stopMediaTracks(); closeRoom(); });
window.addEventListener("beforeunload", () => { stopMediaTracks(); if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl); });
