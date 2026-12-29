/* ==========================================================================
   POST /api/ai-pose
   Admin-only proxy route keeping AI provider API keys strictly server-side.
   ========================================================================== */
import { readJsonBody, sendJson, verifyAdminToken } from "./_lib/supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

  const admin = await verifyAdminToken(req);
  if (!admin) return sendJson(res, 401, { error: "Owner/staff authentication required." });

  if (!process.env.AI_PROVIDER_URL || !process.env.AI_PROVIDER_API_KEY) {
    return sendJson(res, 501, { error: "AI provider env vars are not configured yet." });
  }

  try {
    const body = await readJsonBody(req, 4 * 1024 * 1024);
    const imageBase64 = String(body?.imageBase64 || "");
    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(imageBase64)) {
      return sendJson(res, 400, { error: "Valid base64 JPEG/PNG/WebP image required." });
    }

    const upstream = await fetch(process.env.AI_PROVIDER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.AI_PROVIDER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        imageBase64,
        poseStyle: String(body.poseStyle || "Studio Editorial").slice(0, 60),
        weave: String(body.weave || "Silk").slice(0, 40),
      }),
    });

    if (!upstream.ok) {
      return sendJson(res, 502, { error: `AI upstream failed (${upstream.status}).` });
    }
    const data = await upstream.json();
    return sendJson(res, 200, { ok: true, generatedImageUrl: data.generatedImageUrl || data.url || "" });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: err.message || "Internal error" });
  }
}
