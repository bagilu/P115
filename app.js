"use strict";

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

let mediaStream = null;
let facingMode = "environment";
let photoObjectUrl = null;
let photoCount = 0;

function setStatus(message, kind = "normal") {
  statusText.textContent = message;
  statusText.className = "status";
  if (kind === "success" || kind === "error") {
    statusText.classList.add(kind);
  }
}

function updateControls(cameraActive) {
  startCameraButton.disabled = cameraActive;
  stopCameraButton.disabled = !cameraActive;
  switchCameraButton.disabled = !cameraActive;
  captureButton.disabled = !cameraActive;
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
  startCameraButton.disabled = true;

  stopMediaTracks();

  const constraints = {
    audio: false,
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: 1920 },
      height: { ideal: 1080 }
    }
  };

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = mediaStream;
    await video.play();

    const track = mediaStream.getVideoTracks()[0];
    const settings = track?.getSettings?.() ?? {};
    const width = settings.width || video.videoWidth;
    const height = settings.height || video.videoHeight;

    cameraPlaceholder.classList.add("hidden");
    updateControls(true);
    setStatus(`相機已啟動${width && height ? `｜${width} × ${height}` : ""}`, "success");
  } catch (error) {
    updateControls(false);
    cameraPlaceholder.classList.remove("hidden");
    setStatus(humanizeCameraError(error), "error");
    console.error("Camera start failed:", error);
  }
}

function stopCamera() {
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
  switch (error?.name) {
    case "NotAllowedError":
      return "未取得相機權限。請在瀏覽器網站設定中允許使用相機。";
    case "NotFoundError":
      return "找不到可用的相機。";
    case "NotReadableError":
      return "相機目前可能正被其他 App 使用，請關閉其他相機程式後再試。";
    case "OverconstrainedError":
      return "裝置無法符合指定的相機條件，請重新嘗試。";
    case "SecurityError":
      return "瀏覽器安全設定阻止了相機存取。";
    default:
      return `無法啟動相機${error?.message ? `：${error.message}` : ""}`;
  }
}

function flashViewfinder() {
  flashOverlay.classList.remove("active");
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add("active");
}

function createPhotoFilename() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `P115_RemoteShot_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.jpg`;
}

async function capturePhoto() {
  if (!mediaStream || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    setStatus("相機畫面尚未準備完成。", "error");
    return;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) {
    setStatus("無法取得相機畫面尺寸。", "error");
    return;
  }

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    setStatus("瀏覽器無法建立影像畫布。", "error");
    return;
  }

  context.drawImage(video, 0, 0, width, height);
  flashViewfinder();

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.92);
  });

  if (!blob) {
    setStatus("照片轉換失敗。", "error");
    return;
  }

  if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
  photoObjectUrl = URL.createObjectURL(blob);

  const filename = createPhotoFilename();
  capturedPhoto.src = photoObjectUrl;
  downloadLink.href = photoObjectUrl;
  downloadLink.download = filename;

  photoCount += 1;
  const sizeKb = Math.round(blob.size / 1024);
  photoInfo.textContent = `第 ${photoCount} 張｜${width} × ${height}｜約 ${sizeKb.toLocaleString()} KB`;
  photoSection.classList.remove("hidden");
  setStatus("拍攝成功", "success");

  photoSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function discardPhoto() {
  if (photoObjectUrl) {
    URL.revokeObjectURL(photoObjectUrl);
    photoObjectUrl = null;
  }
  capturedPhoto.removeAttribute("src");
  downloadLink.removeAttribute("href");
  photoSection.classList.add("hidden");
}

startCameraButton.addEventListener("click", startCamera);
stopCameraButton.addEventListener("click", stopCamera);
switchCameraButton.addEventListener("click", switchCamera);
captureButton.addEventListener("click", capturePhoto);
discardButton.addEventListener("click", discardPhoto);

window.addEventListener("pagehide", stopMediaTracks);
window.addEventListener("beforeunload", () => {
  stopMediaTracks();
  if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
});
