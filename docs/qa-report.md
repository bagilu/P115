# P115 V0.081 · SBI-P-SDS v3.8 QA Report

- Project Code：P115
- Web Version：V0.081
- SDS Version：3.8
- Date：2026-11-30
- Commit SHA：N/A（ZIP 交付階段）

| QA | 結果 | 備註 |
|---|---|---|
| QA-01 RLS | PASS | `p115_data.TblP115Rooms` 啟用 RLS |
| QA-02 無前端 Table/View CRUD | PASS | 前端無 `.from()` / REST table CRUD |
| QA-03 RPC-only | PASS | Edge 透過 `P115_RoomAction` RPC 存取 PostgreSQL |
| QA-04 Schema exposure | REVIEW | table 已移出 public；部署後仍須確認 Supabase Exposed Schemas 設定 |
| QA-05 最小 GRANT/REVOKE | PASS | anon/authenticated 無 table 權限；service_role 最小必要權限 |
| QA-06 RLS policy | PASS | 公開角色無 table grants／policy；資料操作僅受控 server path |
| QA-07 RPC least data | PASS | RPC 僅回傳房間控制必要欄位 |
| QA-08 PUBLIC EXECUTE | PASS | RPC 撤除 public/anon/authenticated execute |
| QA-09 INVOKER 優先 | PASS | `P115_RoomAction` 為 SECURITY INVOKER |
| QA-10 service_role 不外洩 | PASS | 僅 Edge 讀取環境內建 service role；前端與 ZIP 無 secret |
| QA-11 密碼顯示/隱藏 | N/A | P115 無登入／密碼欄位 |
| QA-12 config/secret | PASS | ZIP 僅 `config-sample.js`，不含正式 `config.js` |
| QA-13 SQL 專案邊界 | PASS | 僅 P115 schema/table/RPC；P101 登錄 SQL 明列為中央治理例外 |
| QA-14 既有交付規範 | PASS | README / database / docs / 前端齊全 |
| QA-15 Web Version/cache busting | PASS | local CSS/JS 使用 `?v=0.081` |
| QA-16 頁尾版本識別 | PASS | 慈濟大學｜經營管理學系｜好玩實驗室 · Web Version · SDS |
| QA-17～23 海報 | N/A | 本 ZIP 為網站改版，非本次海報交付 |
| QA-24 好玩實驗室連結 | PASS | 指向 P101，為實際 `<a href>` |
| QA-25 P101 分析載入 | PASS（靜態） | index 僅一組 P115 analytics script；端對端仍見 QA-26 |
| QA-26 P101 端對端 | REVIEW | 部署、中央登錄後需在 P101 後台驗證事件，並做故障不影響主功能測試 |
| QA-27 P101 平台治理 | N/A | 由 P101 管理者負責 |
| QA-28 中央登錄 SQL | PASS（交付）/ REVIEW（執行） | 已附登錄與唯讀驗證 SQL；需 P101 授權管理者執行 |
| QA-29 識別評估 | PASS | 見 `docs/identification-review.md` |
| QA-30 SDG | N/A | 無足夠實質關聯，本版不標示 |
| QA-31 WCAG | REVIEW | 以 2.2 AA 為目標，尚未完成正式符合性人工驗收 |
| QA-32 OER | N/A | 無已核准 OER 授權，本版不標示 |
| QA-33 SBI-SC | N/A | 本版尚未核發／顯示 SBI-SC badge |
| QA-34 中央識別資源 | N/A | 本版未載入未核准 badge |
| QA-35 P101 中央資源治理 | N/A | P101 管理者責任 |

## 需人工／部署後完成

1. 執行 P115 migration 與 `P115_HealthCheck.sql`。
2. 重新部署 `P115-room`、`P115-get-turn-credentials`，Verify JWT 維持 false。
3. 由 P101 管理者執行 `P115_P101_Analytics_Register.sql` 並在後台驗證首頁事件。
4. 首頁三語切換 → 進入鏡頭端 → QR 掃描進入遙控端，確認語言一路延續。\n5. 鏡頭端單按鈕流程：自動取得相機權限、啟動相機、建立配對與顯示 QR Code。\n6. 兩支手機實測：直接 P2P、自動 TURN、10 秒預覽、間隔拍攝、停止間隔拍攝、照片下載。
5. 中文／English／日本語逐頁檢查鏡頭端、遙控端、錯誤訊息與 QR 語言傳遞；確認 `<html lang>` 隨語言切換。
6. WCAG 鍵盤、縮放、焦點與行動裝置人工檢查。

