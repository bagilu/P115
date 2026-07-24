# P115 遠拍助手 RemoteShot V0.04

## 已驗證基準
- Edge Function：`P115-get-turn-credentials`
- Metered Free 20GB credentials API **不可加入 region 參數**
- Secrets：`METERED_APP_NAME`、`METERED_API_KEY`
- 強制 TURN 已驗證成功

## V0.04 新增
- `TblP115Rooms` 短效房間資料表
- QR Code 五分鐘有效
- Edge Function 原子化單一 B claim
- 同一 B 的 30 秒重連權
- A 主動關閉房間
- 房間 token 在取得 TURN credentials 前會由資料庫驗證
- 技術說明移到頁面底部
- SBI Lab 頁尾連結

## 部署順序
1. 在 `config.js` 填入既有 Supabase URL 與 publishable/anon key。
2. 依序執行 `Database/` 內 SQL。
3. 部署 `P115-room` 與 `P115-get-turn-credentials`，兩者均關閉 Verify JWT。
4. 保留已設定的 `METERED_APP_NAME`、`METERED_API_KEY`。
5. 上傳根目錄前端檔案至 GitHub Pages。

## 注意
若未來升級 Metered 付費方案，應重新查核官方 API 後再評估 region、global routing 或 project 功能，不可直接自行加入。
