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
    const body = await req.json();
    const action = String(body.action || "");
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    let payload: Record<string, unknown> = { ...body };

    if (action === "create") {
      const roomId = randomHex(6).toUpperCase();
      const token = randomHex(20);
      const tokenHash = await sha256(token);
      const expiresAt = new Date(Date.now() + 300000).toISOString();
      payload = { roomId, tokenHash, expiresAt, forceTurn: Boolean(body.forceTurn) };
      const result = await roomAction(db, action, payload);
      if (result.error) return json({ error: result.error }, Number(result.status) || 500);
      return json({ roomId, token, expiresAt });
    }

    const roomId = String(body.roomId || "").toUpperCase();
    const token = String(body.token || "");
    if (!/^[A-F0-9]{12}$/.test(roomId) || !/^[a-f0-9]{40}$/.test(token)) {
      return json({ error: "Invalid room or token" }, 400);
    }

    payload = {
      roomId,
      tokenHash: await sha256(token),
      controllerId: body.controllerId || null
    };
    const result = await roomAction(db, action, payload);
    if (result.error) return json({ error: result.error }, Number(result.status) || 500);
    return json(result);
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});

async function roomAction(db: ReturnType<typeof createClient>, action: string, payload: Record<string, unknown>) {
  const { data, error } = await db.rpc("P115_RoomAction", { p_action: action, p_payload: payload });
  if (error) throw error;
  return data || { error: "Empty RPC response", status: 500 };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}
function randomHex(bytes: number) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, x => x.toString(16).padStart(2, "0")).join("");
}
async function sha256(v: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
}
