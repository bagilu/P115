import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const { roomId, token, role } = await req.json();
    if (!/^[A-F0-9]{12}$/.test(String(roomId || "")) ||
        !/^[a-f0-9]{40}$/.test(String(token || "")) ||
        !["camera", "controller"].includes(role)) {
      return json({ error: "Invalid request" }, 400);
    }

    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );
    const { data: auth, error: authError } = await db.rpc("P115_RoomAction", {
      p_action: "turn-auth",
      p_payload: { roomId, tokenHash: await sha256(token) }
    });
    if (authError) throw authError;
    if (!auth?.ok) return json({ error: auth?.error || "Invalid or closed room" }, Number(auth?.status) || 403);

    const appName = Deno.env.get("METERED_APP_NAME");
    const apiKey = Deno.env.get("METERED_API_KEY");
    if (!appName || !apiKey) return json({ error: "Metered secrets are not configured" }, 500);

    // Metered Free 20GB: DO NOT add region query parameter.
    const endpoint = new URL(`https://${appName}.metered.live/api/v1/turn/credentials`);
    endpoint.searchParams.set("apiKey", apiKey);

    const response = await fetch(endpoint, { headers: { Accept: "application/json" } });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !Array.isArray(payload)) {
      console.error("Metered error", response.status, payload);
      return json({ error: "Unable to obtain TURN credentials" }, 502);
    }
    return json({ iceServers: payload, source: "metered", fetchedAt: new Date().toISOString() });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}
async function sha256(v: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
}
