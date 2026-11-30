# P115 V0.06 Database Migration

依序執行：

1. `01_MigrateRoomsToPrivateSchema.sql`
2. `02_CreateRPC.sql`
3. `03_Permissions.sql`
4. `P115_HealthCheck.sql`（唯讀驗證）

`P115_P101_Analytics_Register.sql` **不是 P115 專案 migration**。它屬 P101 共用平台治理操作，只能由 P101 授權管理者在中央 Supabase 專案執行。

本版會保留既有房間資料，將 `TblP115Rooms` 從 exposed `public` schema 移入 `p115_data`，並讓 Edge Functions 透過 `P115_RoomAction` RPC 存取資料庫。公開前端仍不具 Table/View CRUD 權限。
