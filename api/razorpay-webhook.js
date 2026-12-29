/* ==========================================================================
   POST /api/razorpay-webhook
   Verifies HMAC-SHA256 X-Razorpay-Signature with timing-safe comparison and
   credits the customer ledger idempotently on payment.captured.
   ========================================================================== */
import {
  isSupabaseConfigured,
  makeId,
  readRawBody,
  sendJson,
  supabaseRest,
  verifyHmacSha256,
} from "./_lib/supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return sendJson(res, 501, { error: "Webhook secret not configured." });

  try {
    const rawBody = await readRawBody(req);
    const sig = req.headers?.["x-razorpay-signature"] || req.headers?.["X-Razorpay-Signature"] || "";
    if (!verifyHmacSha256(rawBody, sig, secret)) {
      return sendJson(res, 401, { error: "Invalid webhook signature." });
    }

    const event = JSON.parse(rawBody || "{}");
    if (event.event !== "payment.captured") {
      return sendJson(res, 200, { ok: true, ignored: event.event || "unknown" });
    }

    if (!isSupabaseConfigured()) {
      return sendJson(res, 501, { error: "Supabase not configured." });
    }

    const paymentEntity = event.payload?.payment?.entity || {};
    const gatewayPaymentId = String(paymentEntity.id || "").trim();
    const amountInr = Math.round((Number(paymentEntity.amount) || 0) / 100);
    const orderId = String(paymentEntity.notes?.orderId || "").trim();
    if (!gatewayPaymentId || amountInr <= 0 || !orderId) {
      return sendJson(res, 400, { error: "Missing payment metadata." });
    }

    // Idempotency check: ignore duplicate webhook retries for same payment ID
    const existing = await supabaseRest(
      `payments?gateway_payment_id=eq.${encodeURIComponent(gatewayPaymentId)}&select=id&limit=1`
    );
    if (existing && existing.length > 0) {
      return sendJson(res, 200, { ok: true, duplicate: true });
    }

    const orders = await supabaseRest(
      `orders?id=eq.${encodeURIComponent(orderId)}&select=id,bill_no,customer_id,total_inr,paid_inr,status&limit=1`
    );
    const order = orders?.[0];
    if (!order) return sendJson(res, 404, { error: "Order not found." });

    const newPaid = Math.min(Number(order.total_inr), Number(order.paid_inr) + amountInr);
    await supabaseRest("payments", {
      method: "POST",
      body: {
        id: makeId("PAY"),
        order_id: order.id,
        customer_id: order.customer_id,
        amount_inr: amountInr,
        mode: String(paymentEntity.method || "Razorpay").toUpperCase(),
        ut_ref: String(paymentEntity.acquirer_data?.rrn || gatewayPaymentId),
        gateway_payment_id: gatewayPaymentId,
        status: "VERIFIED",
        memo: `Razorpay captured ${order.bill_no}`,
      },
    });

    await supabaseRest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      body: {
        paid_inr: newPaid,
        status: order.status === "PENDING_VERIFY" || order.status === "NEW" ? "CONFIRMED" : order.status,
      },
    });

    await supabaseRest("ledger_entries", {
      method: "POST",
      body: {
        id: makeId("LED"),
        customer_id: order.customer_id,
        type: "PAYMENT",
        direction: "CREDIT",
        amount_inr: amountInr,
        ref_id: gatewayPaymentId,
        mode: String(paymentEntity.method || "Razorpay").toUpperCase(),
        memo: `Verified online payment for ${order.bill_no}`,
      },
    });

    await supabaseRest("alerts", {
      method: "POST",
      body: {
        id: makeId("ALT"),
        kind: "PAYMENT_VERIFIED",
        title: "Payment Captured & Verified",
        body: `₹${amountInr.toLocaleString("en-IN")} received for ${order.bill_no}.`,
        tab: "orders",
      },
    });

    return sendJson(res, 200, { ok: true, orderId: order.id, paidInr: newPaid });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
