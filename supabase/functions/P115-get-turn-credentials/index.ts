const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const { roomId, token, role } = await req.json();
    if (!/^[A-F0-9]{12}$/.test(String(roomId || ""))) return json({ error: "Invalid roomId" }, 400);
    if (!/^[a-f0-9]{40}$/.test(String(token || ""))) return json({ error: "Invalid token" }, 400);
    if (!["camera", "controller"].includes(role)) return json({ error: "Invalid role" }, 400);

    const appName = Deno.env.get("METERED_APP_NAME");
    const apiKey = Deno.env.get("METERED_API_KEY");
    if (!appName || !apiKey) return json({ error: "Metered secrets are not configured" }, 500);

    const endpoint = new URL(`https://${appName}.metered.live/api/v1/turn/credentials`);
    endpoint.searchParams.set("apiKey", apiKey);
    endpoint.searchParams.set("region", "global");

    const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !Array.isArray(payload)) {
      console.error("Metered error", response.status, payload);
      return json({ error: "Unable to obtain TURN credentials" }, 502);
    }

    return json({ iceServers: payload, source: "metered", fetchedAt: new Date().toISOString() });
  } catch (error) {
    console.error(error);
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
