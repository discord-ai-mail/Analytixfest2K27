import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  const expectedSecret = Deno.env.get("BANK_WEBHOOK_SECRET");
  const providedSecret = req.headers.get("x-webhook-secret");
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return jsonResponse({ error: "Unauthorized." }, 401);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const deviceId = String(body?.device_id ?? "receiver-phone-1").trim();
    const label = String(body?.label ?? "SBI / GPay Receiver Phone").trim();

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { error } = await adminClient.from("webhook_heartbeats").upsert(
      {
        device_id: deviceId,
        label,
        last_seen_at: new Date().toISOString(),
        battery_level: typeof body?.battery_level === "number" ? body.battery_level : null,
        network_type: typeof body?.network_type === "string" ? body.network_type : null,
      },
      { onConflict: "device_id" }
    );

    if (error) throw error;
    return jsonResponse({ ok: true, device_id: deviceId, synced_at: new Date().toISOString() });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Heartbeat failed." },
      500
    );
  }
});