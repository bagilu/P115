# P115 遠拍助手 RemoteShot V0.081

SDS：**SBI-P-SDS v3.8**

## 本版重點

### 0. V0.081 首頁與鏡頭端簡化\n\n- `index.html` 改為中英日三語專題簡介首頁，包含用途、操作步驟、主要技術與首頁示意圖。\n- 原鏡頭端操作頁移至 `camera.html`。\n- 首頁選擇的語言透過 localStorage 與 `lang` 參數延續到鏡頭端，QR Code 再延續到遙控端。\n- 「啟動相機」不再是獨立步驟；按「設為鏡頭端並顯示 QR Code」會自動取得相機權限、啟動相機並建立配對。\n- 強制 TURN 測試從一般介面隱藏，僅 `camera.html?debug=1` 顯示。\n- 鏡頭端首頁說明加入「建議搭配腳架使用」。\n\n### 1. 中英日三語與介面命名

- 使用者介面統一採「鏡頭端／遙控端」，不再以 A／B 端作為主要顯示名稱。
- 鏡頭端主要操作改為「設為鏡頭端並顯示 QR Code」。
- QR Code 配對說明改為「掃描以設為遙控端」。
- 新增 中文／English／日本語 三語切換，偏好儲存在瀏覽器 localStorage。
- QR 配對網址會帶入 `lang`，另一支手機掃碼後直接使用相同語言。
- 三語共用同一套 HTML/JS 功能，不維護三份分叉頁面。


### 2. 遠端間隔拍攝

遙控端可設定：

- 每隔 N 秒拍一張（5～3600 秒）
- 共拍 M 張（2～100 張）
- 快捷間隔：10 秒、30 秒、60 秒、5 分鐘
- 顯示完成張數與下一張倒數
- A、B 兩端都可停止

第一張不是立即拍攝，而是在第一個 N 秒到達後拍攝。計時由鏡頭端本地執行，遙控端只送一次設定；每張完成後鏡頭端再回報進度。

> 注意：網頁計時器仍受手機作業系統影響。間隔拍攝期間應讓 A 的瀏覽器頁面保持開啟；若裝置進入深度休眠，系統可能延後 JavaScript timer。

### 3. 保留既有已驗證功能

- 一般模式：WebRTC 優先直接 P2P，必要時自動使用 Metered TURN relay。
- 強制 TURN 測試保留於 `camera.html?debug=1` 供技術驗證。
- 10 秒即時預覽＋延長 10 秒。
- QR Code 五分鐘有效。
- 單一 B 控制端鎖定。
- 30 秒重連寬限。
- A 主動結束房間。
- 拍攝後可自動下載 JPG。
- Metered Free 20GB credentials API **不帶 `region` query parameter**。

## SBI-P-SDS v3.8 對齊

- ZIP 僅提供 `config-sample.js`，**不含 `config.js`**；更新部署時保留既有正式 `config.js`。
- Web Version：V0.081；CSS/JS cache-busting 同步為 `?v=0.081`。
- 首頁頁尾顯示實際 SDS 版本，且「好玩實驗室」連至 P101。
- 首頁載入 P101 集中式匿名網站分析，Project Code = `P115`。
- 新增 `privacy.html`。
- 房間 table 移至 `p115_data` 非公開 schema。
- Edge Functions 不再直接 table CRUD，改透過 `P115_RoomAction` RPC。
- RPC 採 `SECURITY INVOKER`，撤除 PUBLIC／anon／authenticated EXECUTE，只授權 service_role。
- 附 Permissions／HealthCheck／P101 中央登錄 SQL。
- 附 `docs/identification-review.md` 與 `docs/qa-report.md`。
- SDG：本版無足夠實質關聯，不標示。
- WCAG：以 2.2 AA 為改善目標，但在完成人工符合性驗收前不使用正式符合標章。
- OER／SBI-SC：尚未符合核發／授權條件，不虛報識別。

## 部署順序

### A. 保留正式 config.js

本 ZIP **沒有** `config.js`。請保留 GitHub 現有已正常運作的 `config.js`。

首次部署才把：

`config-sample.js` → 複製為 `config.js`

並填入 Supabase URL 與 publishable/anon key。

### B. Supabase SQL migration

依序執行：

1. `database/01_MigrateRoomsToPrivateSchema.sql`
2. `database/02_CreateRPC.sql`
3. `database/03_Permissions.sql`
4. `database/P115_HealthCheck.sql`（唯讀驗證）

### C. Edge Functions

重新部署：

- `P115-room`
- `P115-get-turn-credentials`

兩者 Verify JWT 維持 `false`。

Secrets 維持：

- `METERED_APP_NAME`
- `METERED_API_KEY`

Metered API 正確形式：

`https://<app>.metered.live/api/v1/turn/credentials?apiKey=<key>`

**不要加入 `region=global`。** 若未來升級 Metered 付費方案，再依當時官方規格重新討論區域參數。

### D. P101 中央分析登錄

`database/P115_P101_Analytics_Register.sql` 僅供 **P101 授權管理者** 在中央 Supabase 執行，不得混入 P115 migration。

目前檔案以 GitHub Pages canonical origin：`https://bagilu.github.io` 建立；若正式部署 Origin 改變，請先修改再執行。

### E. 實機驗收

至少測試：

1. 鏡頭端啟動相機 → 顯示 QR Code → 遙控端掃描。
2. 一般模式確認可直連；嚴格網路確認必要時自動 TURN。
3. 強制 TURN 測試仍可成功。
4. 10 秒預覽與延長 10 秒。
5. 單張遠端拍攝。
6. 間隔 10 秒 × 3 張，確認第一張在第 10 秒後拍、逐張回報、完成自停。
7. 間隔拍攝中由遙控端停止；另測由鏡頭端停止。
8. 自動下載 JPG 與手動下載備援。
9. P101 後台確認 P115 首頁事件；中央分析失敗時 P115 主功能仍正常。

## 檔案結構

```text
P115_RemoteShot_V0_08/
├── index.html
├── camera.html\n├── controller.html
├── privacy.html
├── home.js\n├── i18n.js\n├── styles.css
├── camera.js
├── controller.js
├── webrtc-utils.js
├── config-sample.js
├── README.md
├── database/
│   ├── 01_MigrateRoomsToPrivateSchema.sql
│   ├── 02_CreateRPC.sql
│   ├── 03_Permissions.sql
│   ├── P115_HealthCheck.sql
│   ├── P115_P101_Analytics_Register.sql
│   └── README.md
├── docs/
│   ├── identification-review.md
│   └── qa-report.md
└── supabase/
    ├── config.toml
    └── functions/
        ├── P115-room/index.ts
        └── P115-get-turn-credentials/index.ts
```
