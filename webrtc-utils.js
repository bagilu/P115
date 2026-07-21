"use strict";

window.P115WebRTC = (() => {
  const cfg = window.P115_CONFIG;

  async function fetchIceServers({ roomId, token, role }) {
    const url = `${cfg.SUPABASE_URL}/functions/v1/${cfg.EDGE_FUNCTION_NAME}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.SUPABASE_PUBLISHABLE_KEY,
        "Authorization": `Bearer ${cfg.SUPABASE_PUBLISHABLE_KEY}`
      },
      body: JSON.stringify({ roomId, token, role })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || `Edge Function 回應 ${response.status}`);
    if (!Array.isArray(body.iceServers) || body.iceServers.length === 0) throw new Error("Edge Function 未回傳 ICE servers");
    return body.iceServers;
  }

  async function getIceConfiguration({ roomId, token, role, forceRelay }) {
    try {
      const iceServers = await fetchIceServers({ roomId, token, role });
      return { iceServers, iceTransportPolicy: forceRelay ? "relay" : "all", source: "metered" };
    } catch (error) {
      if (forceRelay) throw new Error(`強制 TURN 模式無法取得 TURN 設定：${error.message}`);
      console.warn("TURN 設定取得失敗，退回 STUN-only：", error);
      return { iceServers: cfg.FALLBACK_ICE_SERVERS, iceTransportPolicy: "all", source: "fallback", warning: error.message };
    }
  }

  async function describeSelectedConnection(pc) {
    if (!pc) return { label: "未知", kind: "unknown" };
    const stats = await pc.getStats();
    let pair = null;
    stats.forEach((report) => {
      if (report.type === "transport" && report.selectedCandidatePairId) pair = stats.get(report.selectedCandidatePairId);
    });
    if (!pair) {
      stats.forEach((report) => {
        if (report.type === "candidate-pair" && report.state === "succeeded" && (report.nominated || report.selected)) pair = report;
      });
    }
    if (!pair) return { label: "已連線（無法辨識路徑）", kind: "unknown" };
    const local = stats.get(pair.localCandidateId);
    const remote = stats.get(pair.remoteCandidateId);
    const types = [local?.candidateType, remote?.candidateType].filter(Boolean);
    const protocol = local?.protocol || remote?.protocol || "";
    if (types.includes("relay")) return { label: `TURN 中繼${protocol ? `（${protocol.toUpperCase()}）` : ""}`, kind: "relay" };
    return { label: `直接連線${protocol ? `（${protocol.toUpperCase()}）` : ""}`, kind: "direct" };
  }

  return { getIceConfiguration, describeSelectedConnection };
})();
