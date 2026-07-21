# P115 遠拍助手 RemoteShot — V0.01

跨網路雙手機遠端拍攝系統  
Cross-Network Dual-Web Remote Camera System

## 本版本目標

V0.01 僅測試 A 端手機瀏覽器的本機相機能力，不使用 Supabase、WebRTC 或 TURN。

功能：

- 取得相機權限
- 顯示手機相機即時畫面
- 優先啟用後鏡頭
- 切換前／後鏡頭
- 點擊本機快門
- 使用 Canvas 擷取目前影格
- 產生 JPG 預覽
- 下載／儲存 JPG
- 關閉頁面時釋放相機

## 檔案

- `index.html`：主要頁面
- `styles.css`：行動裝置優先介面
- `app.js`：相機控制與拍照程式

## GitHub Pages 測試

1. 建立 GitHub Repository，例如 `P115-RemoteShot`。
2. 將本資料夾中的三個網站檔案上傳至 Repository 根目錄。
3. 進入 `Settings` → `Pages`。
4. Source 選擇 `Deploy from a branch`。
5. Branch 選擇 `main`，Folder 選擇 `/ (root)`。
6. 儲存後開啟 GitHub Pages 提供的 HTTPS 網址。
7. 使用手機瀏覽器開啟並允許相機權限。

## 注意

- `getUserMedia()` 在手機瀏覽器通常必須透過 HTTPS 使用；GitHub Pages 符合此條件。
- 直接雙擊本機 `index.html`，或以一般 HTTP 網址開啟，可能無法取得相機權限。
- 此版本的照片是從瀏覽器相機串流擷取，不等同原生相機 App 的完整畫質、HDR 或多鏡頭運算攝影。
- 不同手機瀏覽器對「下載」行為不同；部分 iPhone 會先開啟圖片，再由使用者長按或透過分享選單儲存。

## 建議測試紀錄

請至少測試：

- Android Chrome
- iPhone Safari（若有）
- 後鏡頭是否正確啟動
- 切換鏡頭是否成功
- 照片方向是否正確
- 下載後解析度與檔案大小
- 直式與橫式拍攝

