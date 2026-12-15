import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) return jsonResponse({ error: "Sign in required." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userErr } = await authClient.auth.getUser(token);
    if (userErr || !userData.user) {
      return jsonResponse({ error: "Invalid or expired session." }, 401);
    }

    const body = await req.json().catch(() => null);
    const cleanCode = String(body?.pass_code ?? "").trim().toUpperCase();
    const cleanRef = String(body?.upi_reference_id ?? "").trim().toUpperCase();
    const proofPath = typeof body?.proof_path === "string" && body.proof_path.trim()
      ? body.proof_path.trim()
      : null;

    if (!cleanCode || !cleanRef || cleanRef.length < 8) {
      return jsonResponse(
        { error: "Enter a valid UPI Transaction Reference / UTR ID." },
        400
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: reg, error: regErr } = await adminClient
      .from("registrations")
      .select("id, created_by, payments(id, method, status, amount, metadata)")
      .eq("registration_code", cleanCode)
      .single();

    if (regErr || !reg) {
      return jsonResponse({ error: "Registration pass code not found." }, 404);
    }

    const payment = Array.isArray(reg.payments) ? reg.payments[0] : reg.payments;
    if (!payment) {
      return jsonResponse({ error: "No payment record found for this registration." }, 404);
    }

    if (payment.status === "PAID") {
      return jsonResponse({ status: "PAID", message: "Payment is already verified and PAID." });
    }

    const existingMeta =
      payment.metadata && typeof payment.metadata === "object" && !Array.isArray(payment.metadata)
        ? payment.metadata
        : {};

    const { data: receipt, error: receiptErr } = await adminClient
      .from("bank_upi_receipts")
      .select("id, utr, amount, claimed_by_payment_id")
      .eq("utr", cleanRef)
      .maybeSingle();

    if (receiptErr) throw receiptErr;

    const nowIso = new Date().toISOString();

    // If bank receipt is not synced yet, save UTR + proof as PENDING so participant isn't lost
    if (!receipt) {
      await adminClient
        .from("payments")
        .update({
          provider: "UPI_SBI",
          provider_payment_id: cleanRef,
          provider_signature_verified: false,
          metadata: {
            ...existingMeta,
            utr_submitted_at: nowIso,
            ...(proofPath ? { proof_screenshot_path: proofPath } : {}),
          },
        })
        .eq("id", payment.id);

      return jsonResponse(
        {
          status: "PENDING",
          message:
            "UTR & proof saved. Bank credit not matched yet—if receiver notifications were off, organizers will verify against bank records.",
        },
        202
      );
    }

    if (receipt.claimed_by_payment_id && receipt.claimed_by_payment_id !== payment.id) {
      return jsonResponse(
        { error: "This UPI reference ID has already been used for another registration." },
        409
      );
    }

    if (Number(receipt.amount) < Number(payment.amount)) {
      return jsonResponse(
        {
          error: `Amount mismatch: received ₹${receipt.amount}, but registration requires ₹${payment.amount}.`,
        },
        422
      );
    }

    const { error: claimErr } = await adminClient
      .from("bank_upi_receipts")
      .update({
        claimed_by_payment_id: payment.id,
        claimed_at: nowIso,
      })
      .eq("id", receipt.id)
      .is("claimed_by_payment_id", null);

    if (claimErr) {
      return jsonResponse({ error: "Could not claim UPI reference. Try again." }, 409);
    }

    const { error: payUpdateErr } = await adminClient
      .from("payments")
      .update({
        status: "PAID",
        provider: "UPI_SBI",
        provider_payment_id: cleanRef,
        provider_signature_verified: true,
        paid_at: nowIso,
        metadata: {
          ...existingMeta,
          matched_bank_receipt_id: receipt.id,
          verified_at: nowIso,
          ...(proofPath ? { proof_screenshot_path: proofPath } : {}),
        },
      })
      .eq("id", payment.id);

    if (payUpdateErr) throw payUpdateErr;

    return jsonResponse({
      status: "PAID",
      message: `Verified ₹${receipt.amount} received for UTR ${cleanRef}.`,
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Verification failed." },
      500
    );
  }
});