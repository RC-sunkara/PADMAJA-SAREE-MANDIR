/* ==========================================================================
   POST /api/create-order
   Computes authoritative totals server-side from live Supabase stock/prices,
   never trusting client-submitted prices, discounts, delivery fees, or GST.
   ========================================================================== */
import {
  computeServerTotals,
  DEFAULT_ADDONS,
  DEFAULT_DELIVERY_OPTIONS,
  isSupabaseConfigured,
  makeId,
  normalizePhoneLast10,
  readJsonBody,
  sendJson,
  supabaseRest,
} from "./_lib/supabase.js";

export function validateOrderItemsAgainstCatalog(requestedItems, catalogRows) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { error: "Order must include at least one item.", status: 400 };
  }
  const map = new Map(catalogRows.map((row) => [row.id, row]));
  const verified = [];

  for (const reqItem of requestedItems) {
    const qty = Math.floor(Number(reqItem?.qty) || 0);
    if (!reqItem?.sareeId || qty < 1 || qty > 10) {
      return { error: "Invalid saree ID or quantity.", status: 400 };
    }
    const saree = map.get(reqItem.sareeId);
    if (!saree || saree.status === "Draft") {
      return { error: `Item ${reqItem.sareeId} is unavailable.`, status: 409 };
    }
    if (saree.status === "Sold Out" || Number(saree.stock) < qty) {
      return { error: `Insufficient stock for ${saree.name}.`, status: 409 };
    }
    verified.push({
      sareeId: saree.id,
      sku: saree.sku,
      name: saree.name,
      weave: saree.weave,
      qty,
      rateInr: Number(saree.price_inr), // Authoritative DB price — ignores client price!
    });
  }
  return { items: verified };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!isSupabaseConfigured()) {
    return sendJson(res, 501, { error: "Backend not configured yet (missing Supabase env vars)." });
  }

  try {
    const body = await readJsonBody(req);
    const customer = body?.customer || {};
    const name = String(customer.name || "").trim().slice(0, 120);
    const phone = String(customer.phone || "").trim().slice(0, 30);
    const email = String(customer.email || "").trim().slice(0, 160);
    const address = String(customer.address || "").trim().slice(0, 400);

    if (!name || normalizePhoneLast10(phone).length < 10 || !address) {
      return sendJson(res, 400, { error: "Name, valid 10-digit phone, and address are required." });
    }

    const ids = [...new Set((body.items || []).map((i) => String(i.sareeId || "").trim()).filter(Boolean))];
    if (!ids.length) return sendJson(res, 400, { error: "No sarees specified." });

    const idFilter = ids.map((id) => `"${id.replace(/"/g, "")}"`).join(",");
    const [catalogRows, settingsRows] = await Promise.all([
      supabaseRest(`sarees?id=in.(${encodeURIComponent(idFilter)})&select=id,sku,name,weave,price_inr,stock,status`),
      supabaseRest(`business_settings?id=eq.1&select=gst_enabled,gst_rate_pct,delivery_options,addons`),
    ]);

    const check = validateOrderItemsAgainstCatalog(body.items, catalogRows || []);
    if (check.error) return sendJson(res, check.status, { error: check.error });

    const cfg = settingsRows?.[0] || {};
    const totals = computeServerTotals({
      items: check.items,
      deliveryMethod: body.deliveryMethod,
      addons: body.addons,
      deliveryOptions: cfg.delivery_options?.india ? cfg.delivery_options : DEFAULT_DELIVERY_OPTIONS,
      addonCatalog: cfg.addons?.fallPico ? cfg.addons : DEFAULT_ADDONS,
      gstEnabled: Boolean(cfg.gst_enabled),
      gstRatePct: Number(cfg.gst_rate_pct) || 5,
    });

    // Find or create customer by last 10 digits of phone
    const last10 = normalizePhoneLast10(phone);
    const existingCust = await supabaseRest(
      `customers?phone=ilike.*${encodeURIComponent(last10)}&select=id&limit=1`
    );
    let customerId = existingCust?.[0]?.id;
    if (!customerId) {
      customerId = makeId("CUST");
      await supabaseRest("customers", {
        method: "POST",
        body: { id: customerId, name, phone, email, city_country: address.slice(0, 80) },
      });
    }

    const orderId = makeId("ORD");
    const billNo = `PSM-B-${new Date().getFullYear()}-${orderId.slice(-4)}`;

    await supabaseRest("orders", {
      method: "POST",
      body: {
        id: orderId,
        bill_no: billNo,
        customer_id: customerId,
        channel: "ONLINE",
        status: "PENDING_VERIFY",
        delivery_method: totals.deliveryMethod,
        delivery_fee_inr: totals.deliveryFeeInr,
        addons: totals.addons,
        addons_fee_inr: totals.addonsFeeInr,
        gst_amount_inr: totals.gstAmountInr,
        subtotal_inr: totals.subtotalInr,
        total_inr: totals.totalInr,
        paid_inr: 0,
        payment_mode: String(body.paymentMode || "UPI").slice(0, 40),
        address,
        notes: String(body.notes || "").trim().slice(0, 500),
      },
    });

    await supabaseRest("order_items", {
      method: "POST",
      body: check.items.map((it) => ({
        order_id: orderId,
        saree_id: it.sareeId,
        sku: it.sku,
        name: it.name,
        weave: it.weave,
        qty: it.qty,
        rate_inr: it.rateInr,
      })),
    });

    await supabaseRest("ledger_entries", {
      method: "POST",
      body: {
        id: makeId("LED"),
        customer_id: customerId,
        type: "BILL",
        direction: "DEBIT",
        amount_inr: totals.totalInr,
        ref_id: billNo,
        mode: String(body.paymentMode || "UPI").slice(0, 40),
        memo: `Online Order ${billNo}`,
      },
    });

    await supabaseRest("alerts", {
      method: "POST",
      body: {
        id: makeId("ALT"),
        kind: "NEW_ORDER",
        title: "New Online Order Received",
        body: `${billNo} • ${name} • ₹${totals.totalInr.toLocaleString("en-IN")}`,
        tab: "orders",
      },
    });

    // Optional live Razorpay order creation
    let razorpayOrderId = null;
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
      const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: totals.totalInr * 100, // paise
          currency: "INR",
          receipt: billNo,
          notes: { orderId, billNo },
        }),
      });
      if (rpRes.ok) {
        const rpOrder = await rpRes.json();
        razorpayOrderId = rpOrder.id;
      }
    }

    return sendJson(res, 201, { orderId, billNo, totalInr: totals.totalInr, totals, razorpayOrderId });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
