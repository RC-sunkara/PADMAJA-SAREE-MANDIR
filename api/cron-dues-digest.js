/* ==========================================================================
   GET /api/cron-dues-digest
   Scheduled daily 09:00 AM IST (03:30 UTC) pending-dues owner digest.
   Protected by Authorization: Bearer ${CRON_SECRET}.
   Supports Email (Resend) and WhatsApp Business Cloud API when configured.
   ========================================================================== */
import {
  isSupabaseConfigured,
  safeEqualHex,
  sendJson,
  supabaseRest,
} from "./_lib/supabase.js";

export function isAuthorizedCron(authHeader, secret) {
  if (!secret || !authHeader || !String(authHeader).startsWith("Bearer ")) return false;
  return safeEqualHex(String(authHeader).slice(7).trim(), String(secret).trim());
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }
  const auth = req.headers?.authorization || req.headers?.Authorization || "";
  if (!isAuthorizedCron(auth, process.env.CRON_SECRET)) {
    return sendJson(res, 401, { error: "Unauthorized cron invocation." });
  }
  if (!isSupabaseConfigured()) {
    return sendJson(res, 501, { error: "Supabase env vars not configured." });
  }

  try {
    const dues = await supabaseRest(
      `customer_balances?pending_due_inr=gt.0&order=pending_due_inr.desc&select=customer_id,name,phone,pending_due_inr`
    );
    const list = dues || [];
    const totalPendingInr = list.reduce((sum, r) => sum + (Number(r.pending_due_inr) || 0), 0);
    const summaryText = list.length
      ? list
          .slice(0, 15)
          .map((r, i) => `${i + 1}. ${r.name} (${r.phone}): ₹${Number(r.pending_due_inr).toLocaleString("en-IN")}`)
          .join("\n")
      : "No pending customer dues today.";

    const dispatched = { email: false, whatsapp: false };

    // Optional Email digest via Resend
    if (process.env.RESEND_API_KEY && process.env.OWNER_EMAIL) {
      const emRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "Padmaja Studio <onboarding@resend.dev>",
          to: [process.env.OWNER_EMAIL],
          subject: `Daily Dues Digest — ₹${totalPendingInr.toLocaleString("en-IN")} (${list.length} patrons)`,
          text: `Padmaja Saree Mandir — Daily Pending Dues Digest\n\nTotal Pending: ₹${totalPendingInr.toLocaleString("en-IN")}\n\n${summaryText}`,
        }),
      });
      dispatched.email = emRes.ok;
    }

    // Optional WhatsApp Cloud API digest to Owner
    if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.OWNER_WHATSAPP_NUMBER) {
      const waRes = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(process.env.WHATSAPP_PHONE_NUMBER_ID)}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: process.env.OWNER_WHATSAPP_NUMBER.replace(/\D/g, ""),
            type: "text",
            text: { body: `Morning Dues Digest\nTotal Pending: ₹${totalPendingInr.toLocaleString("en-IN")}\n\n${summaryText}`.slice(0, 4000) },
          }),
        }
      );
      dispatched.whatsapp = waRes.ok;
    }

    return sendJson(res, 200, { ok: true, pendingCount: list.length, totalPendingInr, dispatched });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
