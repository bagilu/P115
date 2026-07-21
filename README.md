# P115 遠拍助手 RemoteShot — V0.03

跨網路雙手機遠端拍攝系統（Cross-Network Dual-Web Remote Camera System）

## 本版新增
- Supabase Edge Function 代替前端呼叫 Metered API。
- Metered API Key 只存於 Supabase Secrets。
- 一般模式：先嘗試 P2P，必要時自動使用 TURN。
- 強制 TURN 測試模式：`iceTransportPolicy = relay`。
- A、B 顯示實際連線路徑：直接連線或 TURN 中繼。
- 預設仍只傳 DataChannel 控制訊息，不傳影像。

## 一、前端設定
編輯 `config.js`，填入既有 Supabase 專案的 URL 與 Publishable／anon key。不要填 service_role 或 Metered API Key。

## 二、Metered 資料
在 Metered TURN Server 頁面，從已建立的 credential 取得：
- Application name：`https://<appname>.metered.live` 中的 `<appname>`
- API Key：按 `Show API Key`

不要把 API Key 上傳 GitHub。

## 三、設定 Supabase Secrets
Supabase Dashboard → Edge Functions → Secrets，新增：

```text
METERED_APP_NAME=您的appname（不要包含 https:// 與 .metered.live）
METERED_API_KEY=Show API Key 顯示的值
```

## 四、部署 Edge Function
### Dashboard 方法（最簡單）
1. Edge Functions → Deploy a new function。
2. 名稱：`P115-get-turn-credentials`。
3. 將 `supabase/functions/P115-get-turn-credentials/index.ts` 全文貼入。
4. 關閉 Verify JWT／JWT verification（本版無登入，以 room token 做基本格式驗證）。
5. Deploy。

### CLI 方法
```bash
supabase functions deploy P115-get-turn-credentials --no-verify-jwt
```

## 五、上傳 GitHub Pages
上傳根目錄檔案：
- index.html
- controller.html
- styles.css
- config.js
- webrtc-utils.js
- camera.js
- controller.js

`supabase/` 資料夾是部署參考，可一併保存於 Repository。

## 六、測試
### 測試 A：一般模式
1. A 不勾選「強制 TURN 測試」。
2. 建立房間，B 掃碼。
3. 確認遠端快門正常。
4. 查看連線路徑，可能為「直接連線」。

### 測試 B：強制 TURN
1. A 勾選「強制 TURN 測試」。
2. 建立新房間，B 掃碼。
3. 連線成功後，A、B 應顯示「TURN 中繼」。
4. 到 Metered Dashboard 查看 Quota Usage 是否稍後增加。

## 注意
- 強制 TURN 僅供驗證，平時關閉以節省額度。
- Edge Function 若失敗，一般模式會退回 STUN-only；強制 TURN 模式則會直接報錯，避免誤判。
- 本版的 room token 尚未寫入資料庫，因此 Edge Function只能檢查格式，不能驗證房間真實存在。正式伺服器端房間驗證留待 V0.04。
