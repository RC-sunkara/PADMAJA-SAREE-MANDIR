/* ==========================================================================
   POST /api/track-order
   Public safe lookup: requires matching bill_no AND phone last 10 digits.
   Never returns customer email, full ledger, or internal notes.
   ========================================================================== */
import {
  isSupabaseConfigured,
  normalizePhoneLast10,
  readJsonBody,
  sendJson,
  supabaseRest,
} from "./_lib/supabase.js";

export function filterPublicOrderPayload(order, items, phoneInput) {
  if (!order) return null;
  const want = normalizePhoneLast10(phoneInput);
  const actual = normalizePhoneLast10(order.customer_phone || order.customers?.phone || "");
  if (!want || want.length < 10 || want !== actual) return null;

  const totalInr = Number(order.total_inr) || 0;
  const paidInr = Number(order.paid_inr) || 0;
  return {
    billNo: order.bill_no,
    status: order.status,
    trackingCode: order.tracking_code || "",
    deliveryMethod: order.delivery_method,
    totalInr,
    paidInr,
    balanceDueInr: Math.max(0, totalInr - paidInr),
    items: (items || []).map((i) => ({ name: i.name, qty: i.qty })),
    createdAt: order.created_at,
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!isSupabaseConfigured()) {
    return sendJson(res, 501, { error: "Backend not configured yet." });
  }

  try {
    const body = await readJsonBody(req);
    const ref = String(body?.billNo || "").trim();
    const phone = String(body?.phone || "").trim();
    if (!ref || normalizePhoneLast10(phone).length < 10) {
      return sendJson(res, 400, { error: "Bill reference and valid phone number are required." });
    }

    const rows = await supabaseRest(
      `orders?bill_no=ilike.${encodeURIComponent(ref)}&select=id,bill_no,status,tracking_code,delivery_method,total_inr,paid_inr,created_at,customers(phone)&limit=1`
    );
    const order = rows?.[0];
    if (!order) return sendJson(res, 404, { error: "Order not found." });

    const items = await supabaseRest(
      `order_items?order_id=eq.${encodeURIComponent(order.id)}&select=name,qty`
    );
    const safePayload = filterPublicOrderPayload(order, items, phone);
    if (!safePayload) return sendJson(res, 404, { error: "Order not found." });

    return sendJson(res, 200, { ok: true, order: safePayload });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
