"use strict";

// P115 V0.05 公開前端設定。
// 只放 Supabase URL 與 Publishable/anon key；Metered API Key 必須放在 Edge Function Secret。
window.P115_CONFIG = {
  SUPABASE_URL: "https://mfljkyvdadxlrbxlboce.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mbGpreXZkYWR4bHJieGxib2NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MTQwMDUsImV4cCI6MjA4MDM5MDAwNX0.Z4OeacVpO8yM1d1uOWZ6jU2Gl7wgEbhXvAFSqF5pBRs",

  EDGE_FUNCTION_NAME: "P115-get-turn-credentials",
  ROOM_FUNCTION_NAME: "P115-room",

  // Edge Function 暫時不可用時的安全退回值；只能使用 STUN。
  FALLBACK_ICE_SERVERS: [
    { urls: "stun:stun.l.google.com:19302" }
  ],

  // 留空時自動使用目前網站的 controller.html。
  CONTROLLER_BASE_URL: "",

  // 顯示「強制 TURN 測試」開關。正式使用請保持關閉。
  ENABLE_FORCE_TURN_TEST: true,

  // 每次預覽秒數；控制端可在預覽期間延長同樣秒數。
  PREVIEW_DURATION_SECONDS: 10
};
