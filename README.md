# P115 遠拍助手 RemoteShot V0.05.1

本版以 V0.04 已驗證的短效安全房間為基礎，新增：

- 一般模式使用 `iceTransportPolicy: "all"`，優先直接 P2P；嚴格網路環境下由 WebRTC 自動選擇 TURN relay。
- 控制端可按「查看 10 秒預覽」，預覽期間可按「延長 10 秒」。
- 預覽倒數結束後，拍攝端以 `RTCRtpSender.replaceTrack(null)` 停止影像傳輸；遠端快門仍保持連線。
- 頁首移除系所文字，改放在頁尾 SBI Lab 附近。
- 保留 V0.04 的 QR Code 五分鐘期限、單一 B 鎖定、30 秒重連、主動關閉房間。

## 重要部署設定

- Edge Function：`P115-room`
- Edge Function：`P115-get-turn-credentials`
- `config.js` 的名稱必須與上面完全一致。
- Secrets：`METERED_APP_NAME`、`METERED_API_KEY`。
- Metered Free 20GB credentials API **不可加入 `region` query parameter**。
- 正確 API：`https://<app>.metered.live/api/v1/turn/credentials?apiKey=<key>`。
- 兩個 Edge Functions 的 Verify JWT 維持關閉。

V0.05.1 不需新增或修改資料表。若 V0.04 已部署成功，只需更新 GitHub Pages 前端檔案；Edge Function 可保留現有已修正版。


## config.js 更新規則

本更新包只提供 `config.sample.js`，不包含 `config.js`，避免覆蓋 GitHub 上已填妥的 Supabase URL 與 publishable/anon key。部署更新時請保留既有 `config.js`。首次部署才將 `config.sample.js` 複製為 `config.js` 後填入參數。

## V0.05.1 修正

- 修正控制端即時預覽沒有畫面的問題：建立 WebRTC offer 時先以實際相機 track 建立 video receiver，連線完成後移除 track；只有使用者要求預覽時才重新掛載 10 秒。
- A 端新增「拍攝後自動下載 JPG」選項，預設開啟並記住偏好。瀏覽器仍可能要求允許多檔下載；照片會儲存在瀏覽器下載位置，不保證直接進入手機系統相簿。
