"use strict";

// P115 V0.02 公開前端設定
// Supabase URL 與 Publishable/anon key 可放在瀏覽器端；不要放 service_role key。
window.P115_CONFIG = {
  SUPABASE_URL: "https://mfljkyvdadxlrbxlboce.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mbGpreXZkYWR4bHJieGxib2NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MTQwMDUsImV4cCI6MjA4MDM5MDAwNX0.Z4OeacVpO8yM1d1uOWZ6jU2Gl7wgEbhXvAFSqF5pBRs",

  // V0.02 先使用 STUN 驗證核心流程；V0.03 將由 Edge Function 動態取得 TURN 設定。
  ICE_SERVERS: [
    { urls: "stun:stun.l.google.com:19302" }
  ],

  // QR Code 加入網址。留空時自動使用目前網站的 controller.html。
  CONTROLLER_BASE_URL: ""
};
