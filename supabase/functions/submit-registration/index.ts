import { createClient } from "npm:@supabase/supabase-js@2";
import { sendRegistrationEmail } from "../_shared/sendRegistrationEmail.ts";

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
    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!token) return jsonResponse({ error: "Please sign in before registering." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("[submit-registration] Missing Supabase function secrets.");
      return jsonResponse({ error: "Registration service is not configured." }, 500);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) {
      return jsonResponse({ error: "Your session is invalid or expired. Please sign in again." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: roleRow, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (roleError) {
      console.error("[submit-registration] Role lookup failed:", roleError);
      return jsonResponse({ error: "Could not verify your account role." }, 500);
    }
    if (roleRow?.role !== "PARTICIPANT") {
      return jsonResponse({ error: "Only signed-in participant accounts can submit registrations." }, 403);
    }

    const body = await req.json().catch(() => null);
    const registration = body?.registration;
    if (!registration || typeof registration !== "object" || Array.isArray(registration)) {
      return jsonResponse({ error: "Invalid registration request." }, 400);
    }

    const { data, error } = await adminClient.rpc("submit_af2k27_registration", {
      p_created_by: userData.user.id,
      p_payload: registration,
    });

    if (error) {
      console.error("[submit-registration] Database rejected registration:", error);
      const safeMessage = error.message || "Registration could not be completed.";
      const status = error.code === "28000" ? 401 : error.code === "42501" ? 403 : 422;
      return jsonResponse({ error: safeMessage }, status);
    }

    // Non-blocking email notification: mail errors will not fail the registration
    try {
      const firstEvent = registration.events?.[0];
      const primaryPerson = firstEvent?.participants?.[0];
      if (primaryPerson?.email && data?.registration_code) {
        await sendRegistrationEmail({
          to: primaryPerson.email,
          name: primaryPerson.full_name ?? "Participant",
          passCode: data.registration_code,
          college: data.college_name,
          department: data.department_name,
          events: (registration.events ?? []).map((ev: { event_id: string }) => ev.event_id),
          participantCount: Number(data.participant_count ?? 1),
          amount: Number(data.amount ?? 0),
          paymentStatus: data.payment_status,
        });
      }
    } catch (mailErr) {
      console.error("[AF2K27] Email notification skipped:", mailErr);
    }

    return jsonResponse({ registration: data });
  } catch (error) {
    console.error("[submit-registration] Unexpected error:", error);
    return jsonResponse({ error: "Unexpected registration service error. Please try again." }, 500);
  }
});