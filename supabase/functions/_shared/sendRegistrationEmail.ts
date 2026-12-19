import nodemailer from "npm:nodemailer@6.9.16";

export interface RegistrationEmailPayload {
  to: string;
  name: string;
  passCode: string;
  college: string;
  department: string;
  events: string[];
  participantCount: number;
  amount: number;
  paymentStatus: string;
}

const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/BYhTYmtmDfk1u67LcVGKan";

export async function sendRegistrationEmail(
  payload: RegistrationEmailPayload
): Promise<{ sent: boolean; error?: string }> {
  const user = Deno.env.get("SMTP_USER");
  const pass = Deno.env.get("SMTP_PASS");

  if (!user || !pass) {
    console.warn("[AF2K27] SMTP_USER or SMTP_PASS not configured; skipping email.");
    return { sent: false, error: "Missing SMTP credentials" };
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #0a101a; color: #eef2f7; padding: 24px; border: 1px solid #1e293b;">
      <h2 style="color: #e71d36; margin: 0 0 8px;">AnalytixFest 2K27 — Registration Saved</h2>
      <p style="color: #9aa5b4; font-size: 13px; margin: 0 0 18px;">
        Bishop Heber College (Autonomous), Tiruchirappalli
      </p>

      <div style="background: #101927; padding: 14px; border-radius: 6px; margin-bottom: 18px;">
        <p style="margin: 4px 0;"><strong>Pass ID:</strong> <span style="color: #38bdf8;">${payload.passCode}</span></p>
        <p style="margin: 4px 0;"><strong>Name:</strong> ${payload.name}</p>
        <p style="margin: 4px 0;"><strong>College:</strong> ${payload.college}</p>
        <p style="margin: 4px 0;"><strong>Department:</strong> ${payload.department}</p>
        <p style="margin: 4px 0;"><strong>Events:</strong> ${payload.events.join(", ")}</p>
        <p style="margin: 4px 0;"><strong>Participants:</strong> ${payload.participantCount}</p>
        <p style="margin: 4px 0;"><strong>Fee:</strong> ₹${payload.amount}</p>
        <p style="margin: 4px 0;"><strong>Payment Status:</strong> ${payload.paymentStatus}</p>
      </div>

      <p style="font-size: 13px; line-height: 1.5; color: #cbd5e1;">
        Keep this Pass ID safe. You can look up your registration anytime on the symposium portal using the same login account.
      </p>

      <div style="margin: 20px 0; text-align: center;">
        <a href="${WHATSAPP_COMMUNITY_URL}" style="display: inline-block; background: #25d366; color: #050508; font-weight: bold; text-decoration: none; padding: 10px 18px; border-radius: 6px;">
          Join AnalytixFest 2K27 WhatsApp Community
        </a>
      </div>

      <p style="font-size: 11px; color: #64748b; margin-top: 20px;">
        If you did not submit this registration, please ignore this email.
      </p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `AnalytixFest 2K27 <${user}>`,
      to: payload.to,
      subject: `AnalytixFest 2K27 Registration (${payload.passCode})`,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("[AF2K27] Gmail SMTP send failed:", err);
    return { sent: false, error: String(err) };
  }
}