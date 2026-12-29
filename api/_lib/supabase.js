/* ==========================================================================
   SHARED SERVERLESS HELPERS — SUPABASE REST, ADMIN AUTH & PRICE INTEGRITY
   Reads all secrets strictly from process.env (never hardcoded).
   ========================================================================== */
import crypto from "node:crypto";

export const DEFAULT_DELIVERY_OPTIONS = {
  pickup: { label: "Home Studio Pickup", feeInr: 0, freeAboveInr: 0 },
  local: { label: "Local Express Hand Delivery", feeInr: 250, freeAboveInr: 20000 },
  india: { label: "Pan-India Insured Courier", feeInr: 350, freeAboveInr: 25000 },
  international: { label: "International Insured DHL / FedEx", feeInr: 2800, freeAboveInr: 120000 },
};

export const DEFAULT_ADDONS = {
  fallPico: { label: "Fall & Pico Finishing", priceInr: 350 },
  blouseStitch: { label: "Custom Blouse Stitching", priceInr: 1800 },
  giftBox: { label: "Heirloom Bridal Gift Box", priceInr: 450 },
};

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export async function readRawBody(req, maxBytes = 1024 * 1024) {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error("Payload too large");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readJsonBody(req, maxBytes = 1024 * 1024) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  const raw = await readRawBody(req, maxBytes);
  return raw ? JSON.parse(raw) : {};
}

export function safeEqualHex(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyHmacSha256(rawBody, signature, secret) {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  return safeEqualHex(expected, String(signature).trim());
}

export function normalizePhoneLast10(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

export function computeServerTotals({
  items,
  deliveryMethod = "india",
  addons = [],
  deliveryOptions = DEFAULT_DELIVERY_OPTIONS,
  addonCatalog = DEFAULT_ADDONS,
  gstEnabled = false,
  gstRatePct = 5,
}) {
  const subtotalInr = items.reduce((sum, item) => {
    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    const rate = Math.max(0, Math.round(Number(item.rateInr) || 0));
    return sum + qty * rate;
  }, 0);

  const dOpt = deliveryOptions[deliveryMethod] || deliveryOptions.india;
  const deliveryFeeInr =
    dOpt.freeAboveInr > 0 && subtotalInr >= dOpt.freeAboveInr
      ? 0
      : Math.max(0, Math.round(Number(dOpt.feeInr) || 0));

  const validAddons = Array.isArray(addons) ? addons.filter((k) => Boolean(addonCatalog[k])) : [];
  const addonsFeeInr = validAddons.reduce(
    (sum, k) => sum + Math.max(0, Math.round(Number(addonCatalog[k].priceInr) || 0)),
    0
  );

  const preTax = subtotalInr + deliveryFeeInr + addonsFeeInr;
  const gstAmountInr = gstEnabled ? Math.round((preTax * (Number(gstRatePct) || 5)) / 100) : 0;

  return {
    subtotalInr,
    deliveryMethod: deliveryOptions[deliveryMethod] ? deliveryMethod : "india",
    deliveryFeeInr,
    addons: validAddons,
    addonsFeeInr,
    gstAmountInr,
    totalInr: preTax + gstAmountInr,
  };
}

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function supabaseRest(pathAndQuery, { method = "GET", body, prefer } = {}) {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) {
    const err = new Error("Supabase environment variables are not configured.");
    err.statusCode = 501;
    throw err;
  }
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${base}/rest/v1/${pathAndQuery}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Supabase error (${res.status}): ${text.slice(0, 240)}`);
    err.statusCode = res.status;
    throw err;
  }
  return text ? JSON.parse(text) : null;
}

export async function verifyAdminToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  if (!token || !process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) return null;

  const userRes = await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, "")}/auth/v1/user`, {
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!userRes.ok) return null;
  const user = await userRes.json();
  if (!user?.id) return null;

  const roles = await supabaseRest(
    `staff_roles?user_id=eq.${encodeURIComponent(user.id)}&select=role`
  );
  if (!roles || !roles.length) return null;
  return { userId: user.id, role: roles[0].role };
}

export function makeId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}
