/* ==========================================================================
   PADMAJA SAREE MANDIR — PHASE 2 FRONTEND BACKEND ADAPTER (DORMANT IN DEMO)
   Stays completely inactive unless window.PSM_CONFIG_MODE === "production".
   Zero changes required to existing GitHub Pages localStorage demo.
   ========================================================================== */
(function (global) {
  "use strict";

  const mode = global.PSM_CONFIG_MODE === "production" ? "production" : "demo";
  const apiBase = String(global.PSM_API_BASE || "").replace(/\/$/, "");
  let accessToken = "";

  function setAccessToken(token) {
    accessToken = String(token || "").trim();
  }

  async function apiPost(route, payload) {
    if (mode !== "production") {
      throw new Error("Backend adapter is dormant in demo mode.");
    }
    const headers = { "Content-Type": "application/json" };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetch(`${apiBase}${route}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  global.PSMBackend = {
    mode,
    isProduction: () => mode === "production",
    setAccessToken,
    createOrder: (payload) => apiPost("/api/create-order", payload),
    submitRequirement: (payload) => apiPost("/api/submit-requirement", payload),
    trackOrder: (billNo, phone) => apiPost("/api/track-order", { billNo, phone }),
    generateAiPose: (payload) => apiPost("/api/ai-pose", payload),
  };
})(typeof window !== "undefined" ? window : globalThis);
