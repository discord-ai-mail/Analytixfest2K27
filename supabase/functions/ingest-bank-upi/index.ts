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

function parseUpiAlert(text: string): { utr: string | null; amount: number | null } {
  const utrMatch =
    text.match(/(?:ref(?:\s*no)?|utr|rrn|upi\s*id)[:\s#-]*([A-Za-z0-9]{10,22})/i) ||
    text.match(/\b(\d{12})\b/);

  const amountMatch =
    text.match(/(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i) ||
    text.match(/credited\s+(?:by|with)\s*(?:rs\.?|inr|₹)?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);

  const utr = utrMatch ? utrMatch[1].trim().toUpperCase() : null;
  const amount = amountMatch ? Number(amountMatch[1].replace(/,/g, "")) : null;

  return { utr, amount: amount && !Number.isNaN(amount) ? amount : null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  const expectedSecret = Deno.env.get("BANK_WEBHOOK_SECRET");
  const providedSecret = req.headers.get("x-webhook-secret");
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return jsonResponse({ error: "Unauthorized webhook." }, 401);
  }

  try {
    const body = await req.json();
    const rawMessage = String(body?.message ?? body?.text ?? "");
    const parsed = parseUpiAlert(rawMessage);

    const utr = String(body?.utr ?? parsed.utr ?? "").trim().toUpperCase();
    const amount = Number(body?.amount ?? parsed.amount ?? 0);

    if (!utr || utr.length < 8 || amount <= 0) {
      return jsonResponse({ error: "Could not extract valid UTR and amount.", parsed }, 400);
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { error } = await adminClient.from("bank_upi_receipts").upsert(
      {
        utr,
        amount,
        raw_message: rawMessage || null,
        received_at: new Date().toISOString(),
      },
      { onConflict: "utr", ignoreDuplicates: true }
    );

    if (error) throw error;
    return jsonResponse({ ok: true, utr, amount });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Failed to record bank receipt." },
      500
    );
  }
});