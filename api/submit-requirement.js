/* ==========================================================================
   POST /api/submit-requirement
   Saves custom bridal/sourcing requests from the public storefront safely.
   ========================================================================== */
import {
  isSupabaseConfigured,
  makeId,
  normalizePhoneLast10,
  readJsonBody,
  sendJson,
  supabaseRest,
} from "./_lib/supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!isSupabaseConfigured()) {
    return sendJson(res, 501, { error: "Backend not configured yet." });
  }

  try {
    const body = await readJsonBody(req);
    // Simple honeypot spam trap
    if (body?.website) return sendJson(res, 200, { ok: true });

    const name = String(body?.name || "").trim().slice(0, 120);
    const phone = String(body?.phone || "").trim().slice(0, 30);
    if (!name || normalizePhoneLast10(phone).length < 10) {
      return sendJson(res, 400, { error: "Name and valid 10-digit WhatsApp number are required." });
    }

    const reqId = makeId("REQ");
    await supabaseRest("requirements", {
      method: "POST",
      body: {
        id: reqId,
        name,
        phone,
        occasion: String(body.occasion || "").trim().slice(0, 80),
        weave_pref: String(body.weavePref || "Any").trim().slice(0, 60),
        color_pref: String(body.colorPref || "").trim().slice(0, 120),
        budget_max_inr: Math.max(0, Math.round(Number(body.budgetMaxInr) || 0)),
        event_date: body.eventDate ? String(body.eventDate).slice(0, 10) : null,
        city_country: String(body.cityCountry || "").trim().slice(0, 100),
        notes: String(body.notes || "").trim().slice(0, 600),
        status: "NEW",
      },
    });

    await supabaseRest("alerts", {
      method: "POST",
      body: {
        id: makeId("ALT"),
        kind: "REQUIREMENT",
        title: "New Custom Sourcing Request",
        body: `${name} requested ${String(body.weavePref || "Silk")} (${String(body.occasion || "Custom")}).`,
        tab: "requirements",
      },
    });

    return sendJson(res, 201, { ok: true, id: reqId });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
