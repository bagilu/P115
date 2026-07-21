# P115 遠拍助手 RemoteShot — V0.02

跨網路雙手機遠端拍攝系統  
Cross-Network Dual-Web Remote Camera System

## 本版本功能

### A 拍攝端（index.html）
- 啟動手機相機並顯示本機畫面
- 切換前後鏡頭
- 本機拍照、預覽與下載 JPG
- 建立隨機房間與配對權杖
- 顯示控制端 QR Code
- 只允許第一台 B 控制手機加入
- 透過 WebRTC DataChannel 接收遠端快門
- 照片只保留於 A，不傳送影像

### B 控制端（controller.html）
- 掃描 QR Code 後自動加入房間
- 與 A 建立 WebRTC DataChannel
- 遠端按下快門
- 顯示拍攝成功、解析度與拍攝張數

## 架構

- GitHub Pages：靜態網站
- Supabase Realtime Broadcast：WebRTC signaling
- WebRTC RTCDataChannel：遠端快門控制訊息
- STUN：V0.02 先驗證可直接連線的網路環境
- TURN：V0.03 由 Supabase Edge Function 動態取得

## 1. 建立 Supabase 專案

在 Supabase 建立一個新專案，例如：

`P115-RemoteShot`

本版本不需要建立資料表，也不需要執行 SQL。

## 2. 取得前端設定

在 Supabase Dashboard 找到：

- Project URL
- Publishable key，或舊介面中的 anon public key

不要使用 `service_role` key。

## 3. 編輯 config.js

```javascript
window.P115_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT_REF.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "YOUR_PUBLISHABLE_OR_ANON_KEY",
  ICE_SERVERS: [
    { urls: "stun:stun.l.google.com:19302" }
  ],
  CONTROLLER_BASE_URL: ""
};
```

`CONTROLLER_BASE_URL` 留白即可自動產生同一 GitHub Pages 網站下的 `controller.html` 網址。

## 4. 上傳 GitHub Pages

將下列檔案全部上傳到 Repository 根目錄：

- index.html
- controller.html
- styles.css
- config.js
- camera.js
- controller.js
- README.md

再到：

Settings → Pages → Deploy from a branch → main → /(root) → Save

## 5. 測試順序

1. A 手機開啟 GitHub Pages 首頁。
2. 按「啟動相機」。
3. 按「建立控制房間」。
4. B 手機掃描 QR Code。
5. 等待 A、B 都顯示「已連線」。
6. B 按下遠端快門。
7. 確認 A 出現新照片，B 顯示拍攝成功。

## V0.02 限制

- 尚未使用 TURN；不同 5G／嚴格 NAT 環境可能無法建立 WebRTC 連線。
- 房間與 token 只存在於 A、B 瀏覽器記憶體，重新整理後失效。
- QR token 尚未實作五分鐘期限。
- 頁面進入背景或手機鎖定時，瀏覽器可能暫停相機或 Realtime。
- Supabase Broadcast 頻道名稱不是安全機制；本版以高熵 token 做基本配對，正式版仍需 Edge Function 驗證。

## 下一版 V0.03

- Supabase Edge Function
- Metered TURN API secret
- 短效 ICE credentials
- 強制 relay 測試
- QR Code 五分鐘期限
- 單一 B 的伺服器端原子鎖定
