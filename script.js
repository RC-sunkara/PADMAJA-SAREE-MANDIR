/* ==========================================================================
   PADMAJA SAREE MANDIR — 360° LUXURY STOREFRONT + PROTECTED SELLER STUDIO
   ========================================================================== */

const CONFIG = {
  whatsappNumber: "919876543210", // Replace with Padmaja's live WhatsApp number (no '+' or spaces)
  usdExchangeRate: 84, // 1 USD ≈ ₹84 (In production, fetch via backend)
  paymentLinkUrl: "https://razorpay.me/@padmajasareemandir",
  demoSellerPin: "1996", // Founding year PIN (Production: replace with Supabase Magic Link / OTP)
  storageKeys: {
    sarees: "psm_sarees_v4",
    cart: "psm_cart_v3",
    wishlist: "psm_wishlist_v3",
    currency: "psm_currency_v3",
    sellerUnlocked: "psm_seller_unlocked_v3",
  },
};

const INITIAL_SAREES = [
  {
    id: "PSM-KAN-001",
    sku: "PSM-KAN-001",
    name: "Royal Crimson & Pure Zari Kanchipuram Silk",
    weave: "Kanchipuram",
    region: "Tamil Nadu",
    occasion: "Bridal",
    priceInr: 38500,
    stock: 1,
    status: "Only 1 Left",
    description:
      "Handwoven three-ply pure mulberry silk with traditional temple zari border, grand bridal pallu, and matching crimson blouse.",
    care: "Dry clean only. Store wrapped in unbleached muslin cloth; refold every 3 months.",
    mainPhoto: "images/kanchipuram.jpg",
    modelPhoto: "images/hero-saree.jpg",
    modelPoseLabel: "Studio Editorial",
    createdAt: 1735400000006,
  },
  {
    id: "PSM-BAN-002",
    sku: "PSM-BAN-002",
    name: "Varanasi Heritage Katan Banarasi Brocade",
    weave: "Banarasi",
    region: "Uttar Pradesh",
    occasion: "Bridal",
    priceInr: 46000,
    stock: 2,
    status: "In Stock",
    description:
      "Intricate antique gold kadwa jaal woven across luminous sindoor-crimson katan silk—hand-selected from fifth-generation Varanasi weavers.",
    care: "Dry clean only. Avoid direct perfume spray on metallic zari threads.",
    mainPhoto: "images/banarasi.jpg",
    modelPhoto: "",
    modelPoseLabel: "Bridal Palace",
    createdAt: 1735400000005,
  },
  {
    id: "PSM-POC-003",
    sku: "PSM-POC-003",
    name: "Pochampally Crimson & Gold Double Ikat Silk",
    weave: "Pochampally",
    region: "Telangana",
    occasion: "Festive",
    priceInr: 29500,
    stock: 3,
    status: "In Stock",
    description:
      "Precision resist-dyed geometric double ikat patterns framed by an authentic burnished zari border. Feather-light for all-day celebrations.",
    care: "Dry clean recommended. Steam iron on low silk setting from the reverse side.",
    mainPhoto: "images/pochampally.jpg",
    modelPhoto: "",
    modelPoseLabel: "Festive Warm Light",
    createdAt: 1735400000004,
  },
  {
    id: "PSM-GAD-004",
    sku: "PSM-GAD-004",
    name: "Traditional Gadwal Silk with Kuttu Zari Pallu",
    weave: "Gadwal",
    region: "Telangana",
    occasion: "Festive",
    priceInr: 22500,
    stock: 1,
    status: "Only 1 Left",
    description:
      "Signature interlocked kuttu craftsmanship pairing a fluid ceremonial crimson drape with an antique gold temple border.",
    care: "Dry clean only. Air in shade for 20 minutes after wearing before folding.",
    mainPhoto: "images/gadwal.jpg",
    modelPhoto: "",
    modelPoseLabel: "Studio Editorial",
    createdAt: 1735400000003,
  },
  {
    id: "PSM-CHA-005",
    sku: "PSM-CHA-005",
    name: "Chanderi Tissue & Zari Buti Heirloom Saree",
    weave: "Chanderi",
    region: "Madhya Pradesh",
    occasion: "Reception",
    priceInr: 18900,
    stock: 4,
    status: "In Stock",
    description:
      "Gossamer-light Chanderi silk tissue infused with subtle golden ashrafi motifs—curated for graceful modern evening receptions.",
    care: "Gentle dry clean only. Store folded in soft cotton muslin.",
    mainPhoto: "images/chanderi.jpg",
    modelPhoto: "",
    modelPoseLabel: "Festive Warm Light",
    createdAt: 1735400000002,
  },
  {
    id: "PSM-ORG-006",
    sku: "PSM-ORG-006",
    name: "Hand-Embroidered Pure Silk Organza Zardozi",
    weave: "Organza",
    region: "Jaipur, Rajasthan",
    occasion: "Heritage",
    priceInr: 26500,
    stock: 0,
    status: "Sold Out",
    description:
      "Sheer pure mulberry organza finished with delicate gold dabka zardozi scallops. Tap Request Similar Weave to ask Padmaja to source one for you.",
    care: "Professional dry clean only. Store flat in acid-free tissue.",
    mainPhoto: "images/organza.jpg",
    modelPhoto: "",
    modelPoseLabel: "Studio Editorial",
    createdAt: 1735400000001,
  },
];

let state = {
  sarees: loadFromStorage(CONFIG.storageKeys.sarees, INITIAL_SAREES),
  cart: loadFromStorage(CONFIG.storageKeys.cart, []),
  wishlist: loadFromStorage(CONFIG.storageKeys.wishlist, []),
  currency: loadFromStorage(CONFIG.storageKeys.currency, "INR"),
  sellerUnlocked: sessionStorage.getItem(CONFIG.storageKeys.sellerUnlocked) === "true",
  cardViews: {},
  activePaymentMethod: "UPI",
  selectedEmiMonths: 6,
  pendingUploadDataUrl: "",
  aiDraft: {
    sareeId: "",
    sourceImage: "",
    pose: "Studio Editorial",
    generatedImage: "",
  },
  lastOrder: null,
};

// ==========================================================================
// UTILITIES: STORAGE, SANITIZATION, CURRENCY, EMI & SHARE
// ==========================================================================
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return structuredClone(fallback);
    if (typeof fallback === "string" && typeof parsed !== "string") return fallback;
    return parsed ?? structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

if (state.currency !== "INR" && state.currency !== "USD") {
  state.currency = "INR";
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("Browser storage is full. Use a smaller photo or reset demo data.");
    return false;
  }
}

function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeImageUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  if (/^\s*(?:javascript|vbscript):/i.test(trimmed)) return "";
  if (/^data:/i.test(trimmed) && !/^data:image\/(?:jpeg|jpg|png|webp|gif);base64,/i.test(trimmed)) return "";
  return escapeHTML(trimmed);
}

function isSareeAvailable(saree) {
  return Boolean(saree && Number(saree.stock) > 0 && saree.status !== "Sold Out" && saree.status !== "Draft");
}

function syncBodyScrollLock() {
  const overlayOpen =
    !cmdModal.hidden ||
    !authModal.hidden ||
    !qvModal.hidden ||
    cartDrawer.classList.contains("open");
  document.body.style.overflow = overlayOpen ? "hidden" : "";
}

function closeAllOverlays(except = "") {
  if (except !== "cmd" && !cmdModal.hidden) closeCmdPalette();
  if (except !== "auth" && !authModal.hidden) closeAuthModal();
  if (except !== "qv" && !qvModal.hidden) closeQuickView();
  if (except !== "drawer" && cartDrawer.classList.contains("open")) closeDrawer();
}

function formatPrice(inrAmount) {
  if (state.currency === "USD") {
    const usd = Math.round(inrAmount / CONFIG.usdExchangeRate);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(usd);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(inrAmount);
}

function calculateEmiPlan(inrTotal, months) {
  if (months <= 6) {
    return {
      months,
      monthlyInr: Math.ceil(inrTotal / months),
      label: "No-Cost EMI (0%)",
    };
  }
  const r = 0.12 / 12;
  const emi = (inrTotal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  return {
    months,
    monthlyInr: Math.ceil(emi),
    label: "12% p.a. Standard EMI",
  };
}

function deriveStatus(stock, requestedStatus) {
  const qty = Math.max(0, Math.floor(Number(stock) || 0));
  if (requestedStatus === "Draft") return "Draft";
  if (requestedStatus === "Sold Out" || qty <= 0) return "Sold Out";
  if (qty === 1) return "Only 1 Left";
  return "In Stock";
}

function openWhatsApp(message) {
  window.open(
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
}

async function shareSaree(saree) {
  const shareText = `Look at this hand-picked saree from Padmaja Saree Mandir:\n${saree.name} (${saree.weave}) — ${formatPrice(saree.priceInr)} [SKU: ${saree.sku}]`;
  const hasPublicOrigin = window.location.origin && window.location.origin !== "null";
  const shareUrl = hasPublicOrigin
    ? `${window.location.origin}${window.location.pathname}#saree-${encodeURIComponent(saree.id)}`
    : "";

  try {
    if (navigator.share) {
      const payload = shareUrl
        ? { title: saree.name, text: shareText, url: shareUrl }
        : { title: saree.name, text: shareText };
      await navigator.share(payload);
      return;
    }
    if (navigator.clipboard) {
      const copyPayload = shareUrl ? `${shareText}\n${shareUrl}` : shareText;
      await navigator.clipboard.writeText(copyPayload);
      showToast("Saree link & details copied — ready to paste in WhatsApp!");
      return;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }
  openWhatsApp(shareText);
}

let toastTimer;
const toastEl = document.getElementById("silkToast");
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2700);
}

// ==========================================================================
// MOTION ENGINE: SILK SCROLL REVEAL, TRUST COUNT-UP & HERO PARALLAX
// ==========================================================================
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initSilkReveal() {
  const els = document.querySelectorAll(".silk-reveal:not(.is-visible)");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${entry.target.dataset.delay || 0}ms`;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  els.forEach((el) => obs.observe(el));
}

function initTrustCountUp() {
  const trustBar = document.getElementById("trustBar");
  const counters = document.querySelectorAll("[data-count-target]");
  if (!trustBar || prefersReducedMotion || !("IntersectionObserver" in window)) return;

  const obs = new IntersectionObserver(
    (entries, observer) => {
      if (!entries[0].isIntersecting) return;
      counters.forEach((el) => {
        const target = Number(el.dataset.countTarget);
        const suffix = el.dataset.countSuffix || "";
        const duration = 1100;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      observer.disconnect();
    },
    { threshold: 0.35 }
  );
  obs.observe(trustBar);
}

const heroSection = document.getElementById("heroSection");
const parallaxFrame = document.getElementById("parallaxFrame");
if (!prefersReducedMotion && heroSection && parallaxFrame && window.matchMedia("(hover: hover)").matches) {
  heroSection.addEventListener("mousemove", (e) => {
    const rect = heroSection.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    parallaxFrame.style.transform = `translate3d(${x * -12}px, ${y * -10}px, 0)`;
  });
  heroSection.addEventListener("mouseleave", () => {
    parallaxFrame.style.transform = "translate3d(0, 0, 0)";
  });
}

// ==========================================================================
// VISUAL RENDERER (REAL PHOTO OR LUXURY SILK/ZARI ARTWORK)
// ==========================================================================
function buildSareeVisualHTML(saree, viewMode = "flat") {
  const chosenImg = sanitizeImageUrl(viewMode === "model" ? saree.modelPhoto : saree.mainPhoto);
  if (chosenImg) {
    return `<img src="${chosenImg}" alt="${escapeHTML(saree.name)} (${escapeHTML(viewMode)} view)" class="saree-real-img" loading="lazy" />`;
  }
  const isModel = viewMode === "model";
  const badgeText = isModel
    ? `MODEL POSE • ${escapeHTML(saree.modelPoseLabel || "Studio Editorial")}`
    : `FLAT-LAY WEAVE • ${escapeHTML(saree.weave)}`;
  const subText = isModel
    ? "Editorial draped silhouette preview"
    : `${escapeHTML(saree.region)} • Authentic Zari Detail`;

  return `
    <div class="silk-art card-silk-art ${isModel ? "mode-model" : "mode-flat"}">
      <div class="zari-strip top"></div>
      <div class="silk-art-badge">${badgeText}</div>
      <div class="silk-art-center">
        <span class="art-monogram">${isModel ? "DRAPE" : "WEAVE"}</span>
        <strong>${escapeHTML(saree.weave)} Silk</strong>
        <small>${subText}</small>
      </div>
      <div class="zari-strip bottom"></div>
    </div>
  `;
}

// ==========================================================================
// CUSTOMER STOREFRONT: BENTO GRID, SEARCH, FILTER, SORT & SOLD-OUT CAPTURE
// ==========================================================================
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const weaveFilter = document.getElementById("weaveFilter");
const weaveChipBar = document.getElementById("weaveChipBar");
const occasionFilter = document.getElementById("occasionFilter");
const priceFilter = document.getElementById("priceFilter");
const sortSelect = document.getElementById("sortSelect");
const inStockOnly = document.getElementById("inStockOnly");
const resultsCount = document.getElementById("resultsCount");

function getFilteredSarees() {
  const q = searchInput.value.trim().toLowerCase();
  const weave = weaveFilter.value;
  const occasion = occasionFilter.value;
  const price = priceFilter.value;
  const onlyInStock = inStockOnly.checked;

  let list = state.sarees.filter((s) => s.status !== "Draft");
  if (q) {
    list = list.filter((s) =>
      `${s.name} ${s.sku} ${s.weave} ${s.region} ${s.occasion} ${s.description}`.toLowerCase().includes(q)
    );
  }
  if (weave !== "all") list = list.filter((s) => s.weave === weave);
  if (occasion !== "all") list = list.filter((s) => s.occasion === occasion);
  if (onlyInStock) list = list.filter((s) => s.stock > 0 && s.status !== "Sold Out");
  if (price === "under25") list = list.filter((s) => s.priceInr < 25000);
  if (price === "25to40") list = list.filter((s) => s.priceInr >= 25000 && s.priceInr <= 40000);
  if (price === "above40") list = list.filter((s) => s.priceInr > 40000);

  const sort = sortSelect.value;
  if (sort === "price-asc") list.sort((a, b) => a.priceInr - b.priceInr);
  if (sort === "price-desc") list.sort((a, b) => b.priceInr - a.priceInr);
  if (sort === "newest") list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return list;
}

let skeletonTimer;
function renderStorefront(withSkeleton = false) {
  clearTimeout(skeletonTimer);
  if (withSkeleton && !prefersReducedMotion) {
    productGrid.innerHTML = `<div class="skeleton-card"></div><div class="skeleton-card"></div><div class="skeleton-card"></div>`;
    skeletonTimer = setTimeout(() => renderStorefront(false), 180);
    return;
  }

  const list = getFilteredSarees();
  const isUnfiltered =
    !searchInput.value.trim() &&
    weaveFilter.value === "all" &&
    occasionFilter.value === "all" &&
    priceFilter.value === "all" &&
    !inStockOnly.checked;

  resultsCount.textContent = `Showing ${list.length} hand-picked ${list.length === 1 ? "saree" : "sarees"}`;

  if (list.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-catalog">
        <h3 style="font-family: var(--font-display); font-size: 1.75rem;">No matching sarees found</h3>
        <p style="margin: 0.5rem 0 1rem; color: var(--crimson-78);">Try clearing one of your filters or book a live WhatsApp video drape for bespoke pieces.</p>
        <button type="button" class="btn btn-outline btn-sm" id="emptyResetBtn">Reset All Filters</button>
      </div>
    `;
    document.getElementById("emptyResetBtn").addEventListener("click", resetStoreFilters);
    return;
  }

  const cardsHtml = [];
  list.forEach((saree, idx) => {
    const viewMode = state.cardViews[saree.id] || "flat";
    const isSaved = state.wishlist.includes(saree.id);
    const isSoldOut = saree.stock <= 0 || saree.status === "Sold Out";
    const badgeLabel = isSoldOut
      ? "Sold Out"
      : saree.stock === 1
      ? "Only 1 Hand-Picked Piece"
      : "Padmaja’s Pick";
    const emi = calculateEmiPlan(saree.priceInr, 6);
    const featuredClass = isUnfiltered && idx === 0 ? "bento-featured" : "";

    const primaryActionHtml = isSoldOut
      ? `<button type="button" class="btn btn-outline btn-sm" data-request-similar="${escapeHTML(saree.id)}">Request Similar Weave</button>`
      : `<button type="button" class="btn btn-primary btn-sm zari-shimmer" data-add-cart="${escapeHTML(saree.id)}">Add to Bag</button>`;

    cardsHtml.push(`
      <article class="saree-card ${featuredClass}" data-id="${escapeHTML(saree.id)}">
        <div class="card-media">
          <div class="card-media-inner" data-quickview="${escapeHTML(saree.id)}">
            <span class="stock-badge ${isSoldOut ? "badge-soldout" : ""}">${badgeLabel}</span>
            ${buildSareeVisualHTML(saree, viewMode)}
          </div>

          <div class="card-floating-tools">
            <button
              type="button"
              class="card-circle-btn"
              data-share-id="${escapeHTML(saree.id)}"
              aria-label="Share saree link"
              title="Share Saree"
            >↗</button>
            <button
              type="button"
              class="card-circle-btn ${isSaved ? "saved" : ""}"
              data-wishlist="${escapeHTML(saree.id)}"
              aria-label="${isSaved ? "Remove from saved" : "Save saree"}"
              title="${isSaved ? "Saved" : "Save to Wishlist"}"
            >${isSaved ? "♥" : "♡"}</button>
          </div>

          <div class="view-swap-bar" role="group" aria-label="Switch saree photo view">
            <button type="button" class="view-pill ${viewMode === "flat" ? "active" : ""}" data-view-id="${escapeHTML(saree.id)}" data-view-mode="flat">Flat-Lay</button>
            <button type="button" class="view-pill ${viewMode === "model" ? "active" : ""}" data-view-id="${escapeHTML(saree.id)}" data-view-mode="model">Model Pose</button>
          </div>
        </div>

        <div class="card-body">
          <div class="card-meta">
            <span class="weave-origin">${escapeHTML(saree.weave)} • ${escapeHTML(saree.occasion)}</span>
            <span class="price">${formatPrice(saree.priceInr)}</span>
          </div>
          <h3 class="card-title" data-quickview="${escapeHTML(saree.id)}">${escapeHTML(saree.name)}</h3>
          <div class="emi-teaser">From ${formatPrice(emi.monthlyInr)}/mo • No-Cost EMI</div>
          <p class="card-note">${escapeHTML(saree.description)}</p>
          <div class="card-actions">
            ${primaryActionHtml}
            <button type="button" class="btn btn-outline btn-sm" data-quickview="${escapeHTML(saree.id)}">Quick View</button>
          </div>
        </div>
      </article>
    `);

    // Insert Editorial Bento Story Tile right after the wide featured saree
    if (isUnfiltered && idx === 0) {
      cardsHtml.push(`
        <aside class="bento-story-tile">
          <span class="section-kicker">CURATOR’S PROMISE</span>
          <h3>30 Years.<br />Zero Mass Stock.</h3>
          <p>
            Every saree in this archive is individually hand-picked by Padmaja from master looms across India—chosen for authentic drape and pure zari.
          </p>
          <a href="#heritage" class="text-link-sm">Explore Our 30-Year Journey →</a>
        </aside>
      `);
    }
  });

  productGrid.innerHTML = cardsHtml.join("");
}

function syncWeaveChips() {
  if (!weaveChipBar) return;
  const activeWeave = weaveFilter.value;
  weaveChipBar.querySelectorAll("[data-weave-chip]").forEach((chip) => {
    const isActive = chip.dataset.weaveChip === activeWeave;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
}

function resetStoreFilters() {
  searchInput.value = "";
  weaveFilter.value = "all";
  occasionFilter.value = "all";
  priceFilter.value = "all";
  sortSelect.value = "featured";
  inStockOnly.checked = false;
  syncWeaveChips();
  renderStorefront(true);
}

if (weaveChipBar) {
  weaveChipBar.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-weave-chip]");
    if (!chip) return;
    weaveFilter.value = chip.dataset.weaveChip;
    syncWeaveChips();
    renderStorefront(true);
  });
}

weaveFilter.addEventListener("change", () => {
  syncWeaveChips();
  renderStorefront(true);
});
[occasionFilter, priceFilter, sortSelect, inStockOnly].forEach((el) =>
  el.addEventListener("change", () => renderStorefront(true))
);
searchInput.addEventListener("input", () => renderStorefront(false));
document.getElementById("clearFiltersBtn").addEventListener("click", resetStoreFilters);

productGrid.addEventListener("click", (e) => {
  const viewBtn = e.target.closest("[data-view-id]");
  if (viewBtn) {
    state.cardViews[viewBtn.dataset.viewId] = viewBtn.dataset.viewMode;
    renderStorefront(false);
    return;
  }
  const shareBtn = e.target.closest("[data-share-id]");
  if (shareBtn) {
    const s = state.sarees.find((item) => item.id === shareBtn.dataset.shareId);
    if (s) shareSaree(s);
    return;
  }
  const wishBtn = e.target.closest("[data-wishlist]");
  if (wishBtn) return toggleWishlist(wishBtn.dataset.wishlist);

  const addBtn = e.target.closest("[data-add-cart]");
  if (addBtn) return addToCart(addBtn.dataset.addCart);

  const reqBtn = e.target.closest("[data-request-similar]");
  if (reqBtn) {
    const s = state.sarees.find((item) => item.id === reqBtn.dataset.requestSimilar);
    if (s) {
      openWhatsApp(
        `Namaste Padmaja Saree Mandir! I noticed "${s.name}" (SKU: ${s.sku}, ${s.weave}) is sold out. Could you share similar hand-picked pieces or source one on your next weaver trip?`
      );
    }
    return;
  }

  const qvTrigger = e.target.closest("[data-quickview]");
  if (qvTrigger) openQuickView(qvTrigger.dataset.quickview);
});

// ==========================================================================
// ACCORDION FAQ
// ==========================================================================
document.getElementById("faqAccordion").addEventListener("click", (e) => {
  const trigger = e.target.closest(".faq-trigger");
  if (!trigger) return;
  const expanded = trigger.getAttribute("aria-expanded") === "true";
  document.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.setAttribute("aria-expanded", "false");
    btn.nextElementSibling.hidden = true;
  });
  if (!expanded) {
    trigger.setAttribute("aria-expanded", "true");
    trigger.nextElementSibling.hidden = false;
  }
});

// ==========================================================================
// COMMAND PALETTE (Ctrl+K / ⌘K)
// ==========================================================================
const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdModal = document.getElementById("cmdModal");
const cmdInput = document.getElementById("cmdInput");
const cmdResults = document.getElementById("cmdResults");

function openCmdPalette() {
  closeAllOverlays("cmd");
  cmdBackdrop.hidden = false;
  cmdModal.hidden = false;
  cmdInput.value = "";
  renderCmdResults("");
  syncBodyScrollLock();
  requestAnimationFrame(() => cmdInput.focus());
}

function closeCmdPalette() {
  cmdBackdrop.hidden = true;
  cmdModal.hidden = true;
  syncBodyScrollLock();
}

function renderCmdResults(query) {
  const q = query.trim().toLowerCase();
  const matchingSarees = state.sarees
    .filter((s) => s.status !== "Draft")
    .filter((s) => !q || `${s.name} ${s.sku} ${s.weave} ${s.occasion}`.toLowerCase().includes(q))
    .slice(0, 6);

  const quickActions = [
    { label: `Switch Currency (${state.currency === "INR" ? "INR → USD" : "USD → INR"})`, tag: "ACTION", action: "currency" },
    { label: "Track Order Status", tag: "ORDER", action: "track" },
    { label: "Book Live WhatsApp Video Drape", tag: "CONCIERGE", action: "drape" },
    { label: "Open Padmaja’s Seller Studio", tag: "ADMIN", action: "studio" },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const bizEntities =
    state.sellerUnlocked && window.PSMBusiness ? window.PSMBusiness.searchBusinessEntities(q) : [];

  const rows = [
    ...matchingSarees.map(
      (s) => `
      <button type="button" class="cmd-row" data-cmd-saree="${escapeHTML(s.id)}">
        <span><strong>${escapeHTML(s.name)}</strong><br /><small>${escapeHTML(s.weave)} • ${escapeHTML(s.sku)}</small></span>
        <strong>${formatPrice(s.priceInr)}</strong>
      </button>
    `
    ),
    ...bizEntities.map(
      (b) => `
      <button type="button" class="cmd-row" data-cmd-biz="${escapeHTML(b.kind)}" data-cmd-biz-id="${escapeHTML(b.id)}">
        <span><strong>${escapeHTML(b.label)}</strong><br /><small>${escapeHTML(b.sub)}</small></span>
        <small>${escapeHTML(b.kind.toUpperCase())}</small>
      </button>
    `
    ),
    ...quickActions.map(
      (a) => `
      <button type="button" class="cmd-row" data-cmd-action="${a.action}">
        <span>${a.label}</span>
        <small>${a.tag}</small>
      </button>
    `
    ),
  ];

  cmdResults.innerHTML = rows.length
    ? rows.join("")
    : `<div class="empty-stage">No matching sarees or shortcuts found.</div>`;
}

cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));
cmdResults.addEventListener("click", (e) => {
  const sareeBtn = e.target.closest("[data-cmd-saree]");
  if (sareeBtn) {
    closeCmdPalette();
    setSellerMode(false);
    openQuickView(sareeBtn.dataset.cmdSaree);
    return;
  }
  const bizBtn = e.target.closest("[data-cmd-biz]");
  if (bizBtn && window.PSMBusiness) {
    closeCmdPalette();
    setSellerMode(true);
    window.PSMBusiness.openEntityFromCmd(bizBtn.dataset.cmdBiz, bizBtn.dataset.cmdBizId);
    return;
  }
  const actBtn = e.target.closest("[data-cmd-action]");
  if (!actBtn) return;
  closeCmdPalette();
  const act = actBtn.dataset.cmdAction;
  if (act === "currency") toggleCurrency();
  if (act === "track" && window.PSMBusiness) window.PSMBusiness.openTrackOrderModal();
  if (act === "drape") {
    setSellerMode(false, "video-drape");
  }
  if (act === "studio") requestSellerAccess();
});

document.getElementById("openCmdPaletteBtn").addEventListener("click", openCmdPalette);
document.getElementById("mobSearchBtn").addEventListener("click", openCmdPalette);
document.getElementById("closeCmdBtn").addEventListener("click", closeCmdPalette);
cmdBackdrop.addEventListener("click", closeCmdPalette);

// ==========================================================================
// QUICK-VIEW LIGHTBOX MODAL
// ==========================================================================
const qvBackdrop = document.getElementById("qvBackdrop");
const qvModal = document.getElementById("quickViewModal");
const qvContent = document.getElementById("qvContent");
let activeQvId = null;

function openQuickView(sareeId) {
  const saree = state.sarees.find((s) => s.id === sareeId);
  if (!saree) return;
  closeAllOverlays("qv");
  activeQvId = sareeId;
  renderQuickView(saree);
  qvBackdrop.hidden = false;
  qvModal.hidden = false;
  syncBodyScrollLock();
}

function renderQuickView(saree) {
  const viewMode = state.cardViews[saree.id] || "flat";
  const isSoldOut = saree.stock <= 0 || saree.status === "Sold Out";
  const isSaved = state.wishlist.includes(saree.id);
  const emi6 = calculateEmiPlan(saree.priceInr, 6);

  qvContent.innerHTML = `
    <div class="qv-grid">
      <div>
        ${buildSareeVisualHTML(saree, viewMode)}
        <div class="view-swap-bar" style="margin-top: 0.75rem;">
          <button type="button" class="view-pill ${viewMode === "flat" ? "active" : ""}" id="qvFlatBtn">Flat-Lay View</button>
          <button type="button" class="view-pill ${viewMode === "model" ? "active" : ""}" id="qvModelBtn">Model Pose View</button>
        </div>
      </div>

      <div>
        <span class="section-kicker">${escapeHTML(saree.weave)} • ${escapeHTML(saree.region)} • SKU: ${escapeHTML(saree.sku)}</span>
        <h2 id="qvTitle" style="font-family: var(--font-display); font-size: 2rem; line-height: 1.15;">${escapeHTML(saree.name)}</h2>
        <div style="display:flex; align-items:baseline; gap:0.85rem; margin-top: 0.65rem; flex-wrap:wrap;">
          <strong class="price" style="font-size: 1.85rem;">${formatPrice(saree.priceInr)}</strong>
          <span class="demo-badge">${isSoldOut ? "Sold Out" : saree.stock === 1 ? "Only 1 Piece Available" : `${saree.stock} In Stock`}</span>
        </div>
        <p class="emi-teaser" style="margin-top: 0.35rem;">No-Cost EMI from ${formatPrice(emi6.monthlyInr)}/mo (3 &amp; 6 mo) • 9 &amp; 12 mo available</p>

        <p style="font-size: 0.88rem; color: var(--crimson-78); margin-top: 0.75rem;">${escapeHTML(saree.description)}</p>

        <div class="qv-specs">
          <div><strong>Occasion:</strong> ${escapeHTML(saree.occasion)}</div>
          <div><strong>Care:</strong> ${escapeHTML(saree.care)}</div>
          <div><strong>Authenticity:</strong> Personally hand-picked by Padmaja</div>
        </div>

        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          ${
            isSoldOut
              ? `<button type="button" class="btn btn-primary zari-shimmer full-width" id="qvSimilarBtn">Request Similar Weave on WhatsApp →</button>`
              : `<button type="button" class="btn btn-primary zari-shimmer full-width" id="qvAddBtn">Add to Shopping Bag</button>`
          }
          <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qvWishBtn">${isSaved ? "♥ Saved" : "♡ Save"}</button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qvShareBtn">↗ Share</button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qvWaBtn">Video Drape</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("qvFlatBtn").addEventListener("click", () => {
    state.cardViews[saree.id] = "flat";
    renderQuickView(saree);
    renderStorefront(false);
  });
  document.getElementById("qvModelBtn").addEventListener("click", () => {
    state.cardViews[saree.id] = "model";
    renderQuickView(saree);
    renderStorefront(false);
  });
  if (isSoldOut) {
    document.getElementById("qvSimilarBtn").addEventListener("click", () => {
      openWhatsApp(
        `Namaste Padmaja Saree Mandir! "${saree.name}" (SKU: ${saree.sku}) is sold out. Please suggest similar ${saree.weave} sarees.`
      );
    });
  } else {
    document.getElementById("qvAddBtn").addEventListener("click", () => {
      addToCart(saree.id);
      closeQuickView();
    });
  }
  document.getElementById("qvWishBtn").addEventListener("click", () => {
    toggleWishlist(saree.id);
    renderQuickView(saree);
  });
  document.getElementById("qvShareBtn").addEventListener("click", () => shareSaree(saree));
  document.getElementById("qvWaBtn").addEventListener("click", () => {
    openWhatsApp(
      `Namaste Padmaja Saree Mandir! I would love a live video drape for:\n• ${saree.name} (SKU: ${saree.sku}) — ${formatPrice(saree.priceInr)}`
    );
  });
}

function closeQuickView() {
  qvBackdrop.hidden = true;
  qvModal.hidden = true;
  activeQvId = null;
  syncBodyScrollLock();
}
document.getElementById("closeQuickViewBtn").addEventListener("click", closeQuickView);
qvBackdrop.addEventListener("click", closeQuickView);

// ==========================================================================
// WISHLIST & CART WITH STRICT STOCK VALIDATION
// ==========================================================================
function toggleWishlist(sareeId) {
  const idx = state.wishlist.indexOf(sareeId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    showToast("Removed from saved wishlist");
  } else {
    state.wishlist.push(sareeId);
    showToast("Saved to your wishlist");
  }
  saveToStorage(CONFIG.storageKeys.wishlist, state.wishlist);
  updateCounters();
  renderStorefront(false);
  renderWishlistPanel();
}

function addToCart(sareeId) {
  const saree = state.sarees.find((s) => s.id === sareeId);
  if (!isSareeAvailable(saree)) {
    showToast(saree && saree.status === "Draft" ? "This saree is currently unavailable." : "This hand-picked saree is currently sold out.");
    return;
  }

  const existing = state.cart.find((item) => item.id === sareeId);
  const nextQty = existing ? existing.qty + 1 : 1;
  if (nextQty > Number(saree.stock)) {
    showToast(`Only ${saree.stock} piece${saree.stock > 1 ? "s" : ""} available in stock.`);
    return;
  }

  if (existing) existing.qty = nextQty;
  else state.cart.push({ id: sareeId, qty: 1 });

  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  updateCounters();
  renderBagPanel();
  showToast(`Added "${saree.name}" to your bag`);
  openDrawer("bag");
}

function updateCartQty(sareeId, delta) {
  const item = state.cart.find((c) => c.id === sareeId);
  const saree = state.sarees.find((s) => s.id === sareeId);
  if (!item || !saree) return;

  const target = item.qty + delta;
  if (target <= 0) state.cart = state.cart.filter((c) => c.id !== sareeId);
  else if (target > Number(saree.stock)) return showToast(`Maximum stock reached (${saree.stock} left).`);
  else item.qty = target;

  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  updateCounters();
  renderBagPanel();
}

function getCartDetails() {
  const validItems = [];
  let totalInr = 0;
  state.cart.forEach((entry) => {
    const saree = state.sarees.find((s) => s.id === entry.id);
    if (isSareeAvailable(saree)) {
      const safeQty = Math.min(Math.max(1, Number(entry.qty) || 1), Number(saree.stock));
      validItems.push({ saree, qty: safeQty });
      totalInr += Number(saree.priceInr) * safeQty;
    }
  });
  return { validItems, totalInr };
}

function pruneUnavailableCartAndWishlist() {
  const existingIds = new Set(state.sarees.map((s) => s.id));
  const nextCart = state.cart
    .filter((c) => existingIds.has(c.id))
    .map((c) => {
      const s = state.sarees.find((item) => item.id === c.id);
      const maxStock = Math.max(0, Number(s.stock) || 0);
      return { id: c.id, qty: Math.min(Math.max(1, Number(c.qty) || 1), Math.max(1, maxStock)) };
    })
    .filter((c) => isSareeAvailable(state.sarees.find((item) => item.id === c.id)));
  const nextWish = state.wishlist.filter((id) => existingIds.has(id));

  if (JSON.stringify(nextCart) !== JSON.stringify(state.cart)) {
    state.cart = nextCart;
    saveToStorage(CONFIG.storageKeys.cart, state.cart);
  }
  if (JSON.stringify(nextWish) !== JSON.stringify(state.wishlist)) {
    state.wishlist = nextWish;
    saveToStorage(CONFIG.storageKeys.wishlist, state.wishlist);
  }
}

function updateCounters() {
  const { validItems } = getCartDetails();
  const bagCount = validItems.reduce((sum, i) => sum + i.qty, 0);
  const wishCount = state.wishlist.filter((id) =>
    state.sarees.some((s) => s.id === id && s.status !== "Draft")
  ).length;

  ["cartCount", "drawerBagTabCount", "mobBagCount"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = bagCount;
  });
  ["wishlistCount", "drawerWishTabCount", "mobWishCount"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = wishCount;
  });
}

// ==========================================================================
// SLIDE-OVER DRAWER (BAG • WISHLIST • CHECKOUT • CONFIRMATION)
// ==========================================================================
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartDrawer = document.getElementById("cartDrawer");
const drawerTabs = document.getElementById("drawerTabs");
const drawerTitle = document.getElementById("drawerTitle");
const drawerKicker = document.getElementById("drawerKicker");

const bagPanel = document.getElementById("bagPanel");
const wishlistPanel = document.getElementById("wishlistPanel");
const checkoutPanel = document.getElementById("checkoutPanel");
const confirmationPanel = document.getElementById("confirmationPanel");
const tabBagBtn = document.getElementById("tabBagBtn");
const tabWishlistBtn = document.getElementById("tabWishlistBtn");

function switchDrawerPanel(panelName) {
  [bagPanel, wishlistPanel, checkoutPanel, confirmationPanel].forEach((p) => (p.hidden = true));
  const showTabs = panelName === "bag" || panelName === "wishlist";
  drawerTabs.hidden = !showTabs;
  tabBagBtn.classList.toggle("active", panelName === "bag");
  tabWishlistBtn.classList.toggle("active", panelName === "wishlist");

  if (panelName === "bag") {
    drawerKicker.textContent = "YOUR CURATION";
    drawerTitle.textContent = "Shopping Bag";
    bagPanel.hidden = false;
    renderBagPanel();
  } else if (panelName === "wishlist") {
    drawerKicker.textContent = "SAVED TREASURES";
    drawerTitle.textContent = "Wishlist";
    wishlistPanel.hidden = false;
    renderWishlistPanel();
  } else if (panelName === "checkout") {
    drawerKicker.textContent = "SECURE CHECKOUT";
    drawerTitle.textContent = "Complete Your Order";
    checkoutPanel.hidden = false;
    renderPaymentDetails();
  } else {
    drawerKicker.textContent = "THANK YOU";
    drawerTitle.textContent = "Order Confirmed";
    confirmationPanel.hidden = false;
  }
}

let drawerCloseTimer;
function openDrawer(panelName = "bag") {
  clearTimeout(drawerCloseTimer);
  closeAllOverlays("drawer");
  switchDrawerPanel(panelName);
  drawerBackdrop.hidden = false;
  requestAnimationFrame(() => {
    cartDrawer.classList.add("open");
    syncBodyScrollLock();
  });
  cartDrawer.setAttribute("aria-hidden", "false");
  document.getElementById("openCartBtn").setAttribute("aria-expanded", String(panelName === "bag"));
}

function closeDrawer() {
  clearTimeout(drawerCloseTimer);
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.getElementById("openCartBtn").setAttribute("aria-expanded", "false");
  syncBodyScrollLock();
  drawerCloseTimer = setTimeout(() => {
    if (!cartDrawer.classList.contains("open")) {
      drawerBackdrop.hidden = true;
    }
  }, 420);
}

// Swipe right to close drawer on touch devices (ignore vertical scrolls & form controls)
let touchStartX = 0;
let touchStartY = 0;
let ignoreDrawerSwipe = false;
cartDrawer.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
    ignoreDrawerSwipe = Boolean(e.target.closest("input, textarea, select, table"));
  },
  { passive: true }
);
cartDrawer.addEventListener(
  "touchend",
  (e) => {
    if (ignoreDrawerSwipe) return;
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (dx > 85 && Math.abs(dy) < 60) closeDrawer();
  },
  { passive: true }
);

document.getElementById("openCartBtn").addEventListener("click", () => openDrawer("bag"));
document.getElementById("mobBagBtn").addEventListener("click", () => openDrawer("bag"));
document.getElementById("openWishlistBtn").addEventListener("click", () => openDrawer("wishlist"));
document.getElementById("mobWishBtn").addEventListener("click", () => openDrawer("wishlist"));
document.getElementById("closeCartBtn").addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
tabBagBtn.addEventListener("click", () => switchDrawerPanel("bag"));
tabWishlistBtn.addEventListener("click", () => switchDrawerPanel("wishlist"));

function renderBagPanel() {
  const container = document.getElementById("cartItemsContainer");
  const { validItems, totalInr } = getCartDetails();

  document.getElementById("cartSubtotal").textContent = formatPrice(totalInr);
  document.getElementById("checkoutTotalDisplay").textContent = formatPrice(totalInr);

  const emiTeaser = document.getElementById("cartEmiTeaser");
  emiTeaser.textContent =
    totalInr > 0 ? `Or pay ${formatPrice(calculateEmiPlan(totalInr, 6).monthlyInr)}/mo with 6-month No-Cost EMI` : "";

  if (validItems.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1rem; color: var(--crimson-78);">
        <p style="font-family: var(--font-display); font-size: 1.45rem;">Your bag is currently empty</p>
        <p style="font-size: 0.84rem; margin-top: 0.4rem;">Explore Padmaja’s hand-picked weaves and add your favorites here.</p>
      </div>
    `;
    document.getElementById("proceedToCheckoutBtn").disabled = true;
    return;
  }

  document.getElementById("proceedToCheckoutBtn").disabled = false;
  container.innerHTML = validItems
    .map(
      ({ saree, qty }) => `
      <div class="cart-item">
        <div style="flex:1;">
          <div class="cart-item-title">${escapeHTML(saree.name)}</div>
          <div class="cart-item-sub">${escapeHTML(saree.weave)} • Stock left: ${saree.stock}</div>
          <div class="cart-item-controls">
            <button type="button" class="qty-btn" data-bag-dec="${escapeHTML(saree.id)}" aria-label="Decrease quantity">−</button>
            <span>${qty}</span>
            <button type="button" class="qty-btn" data-bag-inc="${escapeHTML(saree.id)}" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-btn" data-bag-rem="${escapeHTML(saree.id)}">Remove</button>
          </div>
        </div>
        <strong>${formatPrice(saree.priceInr * qty)}</strong>
      </div>
    `
    )
    .join("");
}

document.getElementById("cartItemsContainer").addEventListener("click", (e) => {
  const dec = e.target.closest("[data-bag-dec]");
  if (dec) updateCartQty(dec.dataset.bagDec, -1);
  const inc = e.target.closest("[data-bag-inc]");
  if (inc) updateCartQty(inc.dataset.bagInc, 1);
  const rem = e.target.closest("[data-bag-rem]");
  if (rem) {
    state.cart = state.cart.filter((c) => c.id !== rem.dataset.bagRem);
    saveToStorage(CONFIG.storageKeys.cart, state.cart);
    updateCounters();
    renderBagPanel();
  }
});

function renderWishlistPanel() {
  const container = document.getElementById("wishlistItemsContainer");
  const saved = state.sarees.filter((s) => state.wishlist.includes(s.id) && s.status !== "Draft");

  if (saved.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1rem; color: var(--crimson-78);">
        <p style="font-family: var(--font-display); font-size: 1.45rem;">No saved sarees yet</p>
        <p style="font-size: 0.84rem; margin-top: 0.4rem;">Tap the heart button on any saree to compare your favorites.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = saved
    .map((s) => {
      const soldOut = s.stock <= 0 || s.status === "Sold Out";
      return `
        <div class="cart-item">
          <div style="flex:1;">
            <div class="cart-item-title">${escapeHTML(s.name)}</div>
            <div class="cart-item-sub">${escapeHTML(s.weave)} • ${formatPrice(s.priceInr)}</div>
            <div class="cart-item-controls">
              <button type="button" class="btn btn-primary btn-xs" data-wish-add="${escapeHTML(s.id)}" ${soldOut ? "disabled" : ""}>
                ${soldOut ? "Sold Out" : "Move to Bag"}
              </button>
              <button type="button" class="remove-btn" data-wish-rem="${escapeHTML(s.id)}">Remove</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

document.getElementById("wishlistItemsContainer").addEventListener("click", (e) => {
  const add = e.target.closest("[data-wish-add]");
  if (add) addToCart(add.dataset.wishAdd);
  const rem = e.target.closest("[data-wish-rem]");
  if (rem) toggleWishlist(rem.dataset.wishRem);
});

// ==========================================================================
// CHECKOUT & PAYMENT METHOD SWITCHER
// ==========================================================================
document.getElementById("proceedToCheckoutBtn").addEventListener("click", () => {
  if (getCartDetails().validItems.length > 0) switchDrawerPanel("checkout");
});
document.getElementById("backToBagBtn").addEventListener("click", () => switchDrawerPanel("bag"));

function getSelectedDeliveryMethod() {
  const r = document.querySelector('input[name="deliveryMethod"]:checked');
  return r ? r.value : "india";
}

function getSelectedCheckoutAddons() {
  return [...document.querySelectorAll('input[name="checkoutAddon"]:checked')].map((el) => el.value);
}

function getCheckoutTotals() {
  const { validItems, totalInr: subtotalInr } = getCartDetails();
  if (!window.PSMStore) {
    return { validItems, subtotalInr, deliveryFeeInr: 0, addonsFeeInr: 0, gstAmountInr: 0, totalInr: subtotalInr, deliveryMethod: "india", addons: [] };
  }
  const deliveryMethod = getSelectedDeliveryMethod();
  const addons = getSelectedCheckoutAddons();
  const totals = window.PSMStore.computeOrderTotals({ subtotalInr, deliveryMethod, addons });
  return { validItems, deliveryMethod, addons, ...totals };
}

function renderCheckoutBreakdown(totals) {
  const el = document.getElementById("checkoutBreakdown");
  if (!el) return;
  el.innerHTML = `
    <div class="summary-row"><span>Sarees Subtotal</span><span>${formatPrice(totals.subtotalInr)}</span></div>
    <div class="summary-row"><span>Delivery (${escapeHTML(totals.deliveryMethod)})</span><span>${totals.deliveryFeeInr ? formatPrice(totals.deliveryFeeInr) : "Complimentary"}</span></div>
    ${totals.addonsFeeInr ? `<div class="summary-row"><span>Finishing Add-ons</span><span>${formatPrice(totals.addonsFeeInr)}</span></div>` : ""}
    ${totals.gstAmountInr ? `<div class="summary-row"><span>GST</span><span>${formatPrice(totals.gstAmountInr)}</span></div>` : ""}
  `;
}

document.getElementById("deliveryMethodGroup")?.addEventListener("change", renderPaymentDetails);
document.getElementById("checkoutAddonsGroup")?.addEventListener("change", renderPaymentDetails);

document.getElementById("paymentMethodGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".pay-option");
  if (!btn) return;
  state.activePaymentMethod = btn.dataset.method;
  document.querySelectorAll(".pay-option").forEach((b) => b.classList.toggle("active", b === btn));
  renderPaymentDetails();
});

function renderPaymentDetails() {
  const box = document.getElementById("paymentDetailsBox");
  const totals = getCheckoutTotals();
  const totalInr = totals.totalInr;
  renderCheckoutBreakdown(totals);
  document.getElementById("checkoutTotalDisplay").textContent = formatPrice(totalInr);

  const method = state.activePaymentMethod;
  if (method === "UPI") {
    if (window.PSMBusiness && window.PSMQR && state.currency === "INR") {
      box.innerHTML = window.PSMBusiness.renderCheckoutUpiPanel(totalInr, "PSM-CHECKOUT");
    } else if (state.currency === "USD") {
      box.innerHTML = `
        <strong>International Payment Note</strong>
        <p>UPI QR works with Indian bank accounts. For USD cards, please pick <strong>Card</strong> or <strong>Pay Link</strong> — or switch back to INR if paying via an Indian UPI app.</p>
        <button type="button" class="btn btn-outline btn-xs" id="switchToInrUpiBtn">Switch to INR UPI QR</button>
      `;
      document.getElementById("switchToInrUpiBtn")?.addEventListener("click", toggleCurrency);
    } else {
      box.innerHTML = `
        <strong>Instant UPI (GPay / PhonePe / Paytm / BHIM)</strong>
        <input type="text" placeholder="Enter UPI ID (e.g., name@okaxis) — Demo only" />
        <small>Production hook: Trigger Razorpay UPI Intent / QR Checkout.</small>
      `;
    }
  } else if (method === "Card") {
    box.innerHTML = `
      <strong>Indian &amp; International Credit / Debit Cards</strong>
      <input type="text" placeholder="Demo Card Field — Do not enter real card" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
        <input type="text" placeholder="MM / YY" />
        <input type="text" placeholder="CVV" />
      </div>
      <small>Production hook: Mount Stripe Elements or Razorpay Hosted Checkout.</small>
    `;
  } else if (method === "EMI") {
    const rows = [3, 6, 9, 12]
      .map((m) => {
        const plan = calculateEmiPlan(totalInr, m);
        return `
          <tr>
            <td>
              <label style="display:flex; align-items:center; gap:0.35rem; cursor:pointer;">
                <input type="radio" name="emiTenure" value="${m}" ${state.selectedEmiMonths === m ? "checked" : ""} />
                <strong>${m} Mo</strong>
              </label>
            </td>
            <td>${formatPrice(plan.monthlyInr)}/mo</td>
            <td>${plan.label}</td>
          </tr>
        `;
      })
      .join("");
    box.innerHTML = `
      <strong>Select EMI Tenure (Live Breakdown)</strong>
      <table class="emi-table">
        <thead><tr><th>Plan</th><th>Monthly</th><th>Terms</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <small>Production hook: Enable Razorpay Card &amp; Cardless EMI in live checkout.</small>
    `;
    box.querySelectorAll('input[name="emiTenure"]').forEach((r) =>
      r.addEventListener("change", (ev) => (state.selectedEmiMonths = Number(ev.target.value)))
    );
  } else if (method === "Payment Link") {
    box.innerHTML = `
      <strong>Verified Hosted Payment Link</strong>
      <p>Reserves your saree and opens Padmaja’s hosted Razorpay / Stripe settlement link in INR or USD.</p>
    `;
  } else {
    box.innerHTML = `
      <strong>WhatsApp Video Drape &amp; Personal Order</strong>
      <p>Reserves your curation and generates a ready-to-send itemized WhatsApp order to confirm with Padmaja live.</p>
    `;
  }
}

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const totals = getCheckoutTotals();
  const { validItems } = totals;
  if (validItems.length === 0) return;

  const customer = {
    name: document.getElementById("custName").value.trim(),
    phone: document.getElementById("custPhone").value.trim(),
    email: document.getElementById("custEmail").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
  };
  if (!customer.name || !customer.phone || !customer.email || !customer.address) {
    showToast("Please complete all required delivery details.");
    return;
  }

  const utRef = document.getElementById("checkoutUtrInput")?.value.trim() || "";
  const isUpiVerify = state.activePaymentMethod === "UPI" && state.currency === "INR";

  validItems.forEach(({ saree, qty }) => {
    saree.stock = Math.max(0, Number(saree.stock) - qty);
    saree.status = deriveStatus(saree.stock, saree.status);
    if (window.PSMStore) {
      window.PSMStore.addStockLog({ sareeId: saree.id, sku: saree.sku, delta: -qty, reason: `Online order (${customer.name})` });
    }
  });
  saveToStorage(CONFIG.storageKeys.sarees, state.sarees);

  let orderId = `PSM-${Date.now().toString().slice(-6)}`;
  if (window.PSMStore) {
    const created = window.PSMStore.createBillAndOrder({
      customer,
      channel: "ONLINE",
      items: validItems.map(({ saree, qty }) => ({
        sareeId: saree.id,
        sku: saree.sku,
        name: saree.name,
        weave: saree.weave,
        qty,
        rateInr: saree.priceInr,
      })),
      deliveryMethod: totals.deliveryMethod,
      addons: totals.addons,
      initialPaidInr: isUpiVerify || state.activePaymentMethod === "WhatsApp" ? 0 : totals.totalInr,
      paymentMode: state.activePaymentMethod === "EMI" ? `EMI (${state.selectedEmiMonths} Mo)` : state.activePaymentMethod,
      utRef,
      paymentPendingVerification: isUpiVerify,
      notes: isUpiVerify ? "Online checkout via dynamic UPI QR — awaiting UTR verification." : "Online storefront order",
    });
    orderId = created.order.billNo;
  }

  const paymentSummary =
    state.activePaymentMethod === "EMI"
      ? `EMI (${state.selectedEmiMonths} Months)`
      : isUpiVerify
      ? "UPI QR (Pending Verification)"
      : state.activePaymentMethod;

  state.lastOrder = {
    orderId,
    customer,
    items: validItems.map(({ saree, qty }) => ({
      name: saree.name,
      sku: saree.sku,
      qty,
      lineInr: saree.priceInr * qty,
    })),
    totalInr: totals.totalInr,
    paymentSummary,
  };

  state.cart = [];
  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  e.target.reset();
  updateCounters();
  renderStorefront(false);
  renderSellerDashboard();
  if (window.PSMBusiness) window.PSMBusiness.updateAlertsBadge();
  renderOrderConfirmation(state.lastOrder);
  switchDrawerPanel("confirmation");
  showToast(`Demo Order ${orderId} submitted!`);

  if (state.activePaymentMethod === "Payment Link") {
    const payUrl = (window.PSMStore && window.PSMStore.db.settings.paymentLinkUrl) || CONFIG.paymentLinkUrl;
    window.open(payUrl, "_blank", "noopener,noreferrer");
  }
});

function renderOrderConfirmation(order) {
  const container = document.getElementById("confirmationContent");
  const lines = order.items
    .map(
      (i) =>
        `<div class="summary-row"><span>${escapeHTML(i.name)} × ${i.qty}</span><strong>${formatPrice(i.lineInr)}</strong></div>`
    )
    .join("");

  container.innerHTML = `
    <div class="confirm-card">
      <span class="demo-badge" style="align-self:flex-start;">Order Ref: ${order.orderId}</span>
      <h3 style="font-family: var(--font-display); font-size: 1.7rem;">Thank you, ${escapeHTML(order.customer.name)}!</h3>
      <p style="font-size: 0.84rem; color: var(--crimson-78);">Your hand-picked curation is reserved and live stock has been updated.</p>
      <div style="border-top: 1px solid var(--gold-22); padding-top: 0.75rem;">
        ${lines}
        <div class="summary-row summary-total">
          <span>Total (${escapeHTML(order.paymentSummary)})</span>
          <strong>${formatPrice(order.totalInr)}</strong>
        </div>
      </div>
      <p style="font-size: 0.78rem; color: var(--crimson-78);"><strong>Delivering to:</strong> ${escapeHTML(order.customer.address)}</p>
    </div>
    <button type="button" class="btn btn-primary zari-shimmer full-width" id="sendOrderWaBtn">Send Order Copy on WhatsApp →</button>
    <button type="button" class="btn btn-outline full-width" id="continueShopBtn">Continue Exploring</button>
  `;

  document.getElementById("sendOrderWaBtn").addEventListener("click", () => {
    const textLines = order.items
      .map((i, idx) => `${idx + 1}. ${i.name} (${i.sku}) × ${i.qty} — ${formatPrice(i.lineInr)}`)
      .join("\n");
    openWhatsApp(
      `Namaste Padmaja Saree Mandir! Order Ref: ${order.orderId}\n\nItems:\n${textLines}\n\nTotal: ${formatPrice(order.totalInr)}\nPayment: ${order.paymentSummary}\nCustomer: ${order.customer.name}\nAddress: ${order.customer.address}`
    );
  });
  document.getElementById("continueShopBtn").addEventListener("click", closeDrawer);
}

// ==========================================================================
// CURRENCY TOGGLE & VIDEO DRAPE FORM
// ==========================================================================
const currencyBtn = document.getElementById("currencyToggleBtn");
function updateCurrencyUI() {
  currencyBtn.textContent = state.currency === "INR" ? "₹ INR" : "$ USD";
}

function toggleCurrency() {
  state.currency = state.currency === "INR" ? "USD" : "INR";
  saveToStorage(CONFIG.storageKeys.currency, state.currency);
  updateCurrencyUI();
  renderStorefront(false);
  renderBagPanel();
  renderWishlistPanel();
  if (!sellerStudioView.hidden) renderSellerDashboard();
  if (!checkoutPanel.hidden) renderPaymentDetails();
  if (!confirmationPanel.hidden && state.lastOrder) renderOrderConfirmation(state.lastOrder);
  if (activeQvId) {
    const s = state.sarees.find((item) => item.id === activeQvId);
    if (s) renderQuickView(s);
  }
  showToast(`Switched prices to ${state.currency}`);
}

currencyBtn.addEventListener("click", toggleCurrency);

document.getElementById("videoDrapeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("drapeName").value.trim();
  const occasion = document.getElementById("drapeOccasion").value;
  const slot = document.getElementById("drapeSlot").value;
  openWhatsApp(
    `Namaste Padmaja Saree Mandir! My name is ${name}. I would like to book a complimentary 15-minute live WhatsApp video drape.\n• Occasion: ${occasion}\n• Preferred Time: ${slot}`
  );
});

// ==========================================================================
// ROLE-PROTECTED SELLER STUDIO & AUTH GATE
// ==========================================================================
const storefrontView = document.getElementById("storefrontView");
const sellerStudioView = document.getElementById("sellerStudioView");
const toggleSellerBtn = document.getElementById("toggleSellerBtn");
const authBackdrop = document.getElementById("authBackdrop");
const authModal = document.getElementById("authModal");
const sellerPinInput = document.getElementById("sellerPinInput");

function openAuthModal() {
  closeAllOverlays("auth");
  authBackdrop.hidden = false;
  authModal.hidden = false;
  sellerPinInput.value = "";
  syncBodyScrollLock();
  requestAnimationFrame(() => sellerPinInput.focus());
}

function closeAuthModal() {
  authBackdrop.hidden = true;
  authModal.hidden = true;
  syncBodyScrollLock();
}

function requestSellerAccess() {
  if (!sellerStudioView.hidden) return setSellerMode(false);
  if (state.sellerUnlocked) return setSellerMode(true);
  openAuthModal();
}

function setSellerMode(isSeller, scrollTargetId = "") {
  storefrontView.hidden = isSeller;
  sellerStudioView.hidden = !isSeller;
  toggleSellerBtn.setAttribute("aria-pressed", String(isSeller));
  toggleSellerBtn.textContent = isSeller ? "← Storefront" : "Seller Studio";
  if (isSeller) {
    renderSellerDashboard();
    populateAiSareeDropdown();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    renderStorefront(false);
    const target = scrollTargetId ? document.getElementById(scrollTargetId) : null;
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth" }));
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
}

document.getElementById("sellerAuthForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (sellerPinInput.value.trim() === CONFIG.demoSellerPin) {
    state.sellerUnlocked = true;
    sessionStorage.setItem(CONFIG.storageKeys.sellerUnlocked, "true");
    closeAuthModal();
    setSellerMode(true);
    showToast("Welcome back, Padmaja! Seller Studio unlocked.");
  } else {
    showToast("Incorrect PIN. Demo Studio PIN is 1996.");
    sellerPinInput.select();
  }
});

toggleSellerBtn.addEventListener("click", requestSellerAccess);
document.getElementById("closeAuthBtn").addEventListener("click", closeAuthModal);
authBackdrop.addEventListener("click", closeAuthModal);
document.getElementById("backToStoreBtn").addEventListener("click", () => setSellerMode(false));
document.getElementById("lockStudioBtn").addEventListener("click", () => {
  state.sellerUnlocked = false;
  sessionStorage.removeItem(CONFIG.storageKeys.sellerUnlocked);
  setSellerMode(false);
  showToast("Seller Studio locked");
});

["brandHomeLink", "mobHomeLink"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", () => { if (!sellerStudioView.hidden) setSellerMode(false); });
});

const mobDrapeLink = document.getElementById("mobDrapeLink");
if (mobDrapeLink) {
  mobDrapeLink.addEventListener("click", (e) => {
    if (!sellerStudioView.hidden) {
      e.preventDefault();
      setSellerMode(false, "video-drape");
    }
  });
}

document.querySelectorAll('.nav-links a[href^="#"], .footer-links a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    if (!sellerStudioView.hidden) {
      e.preventDefault();
      const targetId = link.getAttribute("href").slice(1);
      setSellerMode(false, targetId);
    }
  });
});

// Seller Tabs
const studioTabBtns = document.querySelectorAll(".studio-tab-btn");
const studioPanels = {
  overview: document.getElementById("studioOverviewTab"),
  orders: document.getElementById("studioOrdersTab"),
  customers: document.getElementById("studioCustomersTab"),
  dues: document.getElementById("studioDuesTab"),
  inventory: document.getElementById("studioInventoryTab"),
  form: document.getElementById("studioFormTab"),
  requirements: document.getElementById("studioRequirementsTab"),
  analytics: document.getElementById("studioAnalyticsTab"),
  ai: document.getElementById("studioAiTab"),
  settings: document.getElementById("studioSettingsTab"),
};

function switchStudioTab(tabKey) {
  studioTabBtns.forEach((btn) => {
    const isActive = btn.dataset.studioTab === tabKey;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
  Object.entries(studioPanels).forEach(([k, panel]) => {
    if (panel) panel.hidden = k !== tabKey;
  });
  if (tabKey === "ai") populateAiSareeDropdown();
  if (window.PSMBusiness) {
    if (tabKey === "overview") window.PSMBusiness.renderOverviewTab();
    if (tabKey === "orders") window.PSMBusiness.renderOrdersTab();
    if (tabKey === "customers") window.PSMBusiness.renderCustomersTab();
    if (tabKey === "dues") window.PSMBusiness.renderDuesTab();
    if (tabKey === "requirements") window.PSMBusiness.renderRequirementsTab();
    if (tabKey === "analytics") window.PSMBusiness.renderAnalyticsTab();
    if (tabKey === "settings") window.PSMBusiness.renderSettingsTab();
  }
}

studioTabBtns.forEach((btn) => btn.addEventListener("click", () => switchStudioTab(btn.dataset.studioTab)));
document.getElementById("openStockLogsBtn")?.addEventListener("click", () => window.PSMBusiness?.openStockLogModal(""));
document.getElementById("jumpToAddBtn").addEventListener("click", () => {
  resetSareeForm();
  switchStudioTab("form");
});

function renderSellerDashboard() {
  document.getElementById("kpiTotal").textContent = state.sarees.length;
  document.getElementById("kpiPublished").textContent = state.sarees.filter((s) => s.status !== "Draft").length;
  document.getElementById("kpiLowStock").textContent = state.sarees.filter(
    (s) => s.stock === 1 && s.status !== "Draft"
  ).length;
  document.getElementById("kpiSoldOut").textContent = state.sarees.filter(
    (s) => s.stock <= 0 || s.status === "Sold Out"
  ).length;

  const listEl = document.getElementById("sellerInventoryList");
  listEl.innerHTML = state.sarees
    .map((s) => {
      const safeMain = sanitizeImageUrl(s.mainPhoto);
      const thumb = safeMain
        ? `<img src="${safeMain}" alt="${escapeHTML(s.name)}" />`
        : `<div class="inv-thumb-art">${escapeHTML(s.weave.slice(0, 3).toUpperCase())}</div>`;
      const isSold = s.stock <= 0 || s.status === "Sold Out";
      return `
        <div class="inv-row">
          <div class="inv-thumb">${thumb}</div>
          <div class="inv-info">
            <strong>${escapeHTML(s.name)}</strong>
            <div class="inv-meta">
              SKU: ${escapeHTML(s.sku)} • ${escapeHTML(s.weave)} (${escapeHTML(s.occasion)}) •
              <strong>${formatPrice(s.priceInr)}</strong> •
              <span class="demo-badge">${escapeHTML(s.status)}</span>
            </div>
          </div>
          <div class="inv-stock-ctrl">
            <button type="button" class="qty-btn" data-inv-dec="${escapeHTML(s.id)}" aria-label="Decrease stock">−</button>
            <strong style="min-width:24px; text-align:center;">${s.stock}</strong>
            <button type="button" class="qty-btn" data-inv-inc="${escapeHTML(s.id)}" aria-label="Increase stock">+</button>
          </div>
          <div class="inv-actions">
            <button type="button" class="btn btn-outline btn-xs" data-inv-tag="${escapeHTML(s.id)}">QR Tag</button>
            <button type="button" class="btn btn-outline btn-xs" data-inv-toggle="${escapeHTML(s.id)}">
              ${isSold || s.status === "Draft" ? "Publish" : "Mark Sold Out"}
            </button>
            <button type="button" class="btn btn-outline btn-xs" data-inv-edit="${escapeHTML(s.id)}">Edit</button>
            <button type="button" class="btn btn-outline btn-xs" data-inv-del="${escapeHTML(s.id)}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

document.getElementById("sellerInventoryList").addEventListener("click", (e) => {
  const dec = e.target.closest("[data-inv-dec]");
  if (dec) return adjustSellerStock(dec.dataset.invDec, -1);
  const inc = e.target.closest("[data-inv-inc]");
  if (inc) return adjustSellerStock(inc.dataset.invInc, 1);

  const tagBtn = e.target.closest("[data-inv-tag]");
  if (tagBtn && window.PSMBusiness) {
    const s = state.sarees.find((item) => item.id === tagBtn.dataset.invTag);
    if (s) window.PSMBusiness.printSareeTag(s);
    return;
  }

  const toggle = e.target.closest("[data-inv-toggle]");
  if (toggle) {
    const s = state.sarees.find((item) => item.id === toggle.dataset.invToggle);
    if (!s) return;
    if (s.stock <= 0 || s.status === "Sold Out" || s.status === "Draft") {
      s.stock = Math.max(1, s.stock);
      s.status = deriveStatus(s.stock, "In Stock");
      showToast(`Published "${s.name}" live`);
    } else {
      s.stock = 0;
      s.status = "Sold Out";
      showToast(`Marked "${s.name}" Sold Out`);
    }
    persistAndSyncAll();
    return;
  }

  const edit = e.target.closest("[data-inv-edit]");
  if (edit) return loadSareeIntoForm(edit.dataset.invEdit);

  const del = e.target.closest("[data-inv-del]");
  if (del) {
    const target = state.sarees.find((item) => item.id === del.dataset.invDel);
    if (target && confirm(`Delete "${target.name}" from Padmaja Saree Mandir?`)) {
      state.sarees = state.sarees.filter((item) => item.id !== target.id);
      delete state.cardViews[target.id];
      if (document.getElementById("editSareeId").value === target.id) resetSareeForm();
      if (state.aiDraft.sareeId === target.id) {
        state.aiDraft.sareeId = "";
        state.aiDraft.sourceImage = "";
        resetAiApprovalGate();
      }
      if (activeQvId === target.id) closeQuickView();
      persistAndSyncAll();
      showToast("Saree listing deleted");
    }
  }
});

function adjustSellerStock(sareeId, delta) {
  const s = state.sarees.find((item) => item.id === sareeId);
  if (!s) return;
  s.stock = Math.max(0, Number(s.stock) + delta);
  s.status = deriveStatus(s.stock, s.status === "Draft" ? "Draft" : "In Stock");
  if (window.PSMStore) {
    window.PSMStore.addStockLog({ sareeId: s.id, sku: s.sku, delta, reason: "Manual Seller Studio adjustment" });
  }
  persistAndSyncAll();
}

function persistAndSyncAll() {
  const saved = saveToStorage(CONFIG.storageKeys.sarees, state.sarees);
  pruneUnavailableCartAndWishlist();
  renderSellerDashboard();
  renderStorefront(false);
  renderBagPanel();
  renderWishlistPanel();
  updateCounters();
  if (window.PSMBusiness) {
    window.PSMBusiness.updateAlertsBadge();
    if (!studioPanels.overview?.hidden) window.PSMBusiness.renderOverviewTab();
    if (!studioPanels.analytics?.hidden) window.PSMBusiness.renderAnalyticsTab();
  }
  if (!studioPanels.ai.hidden) populateAiSareeDropdown();
  return saved;
}

// Photo Compression & Drag-and-Drop Upload
function compressUploadedImage(file, maxWidth = 760) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      return reject(new Error("Selected file is not an image."));
    }
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        if (!img.width || !img.height) return reject(new Error("Invalid image dimensions."));
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable."));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const photoDropzone = document.getElementById("photoDropzone");
const photoFileInput = document.getElementById("photoFileInput");
const uploadPreviewBox = document.getElementById("uploadPreviewBox");
const uploadPreviewImg = document.getElementById("uploadPreviewImg");

photoDropzone.addEventListener("click", (e) => {
  if (!e.target.closest("#clearUploadedPhotoBtn")) photoFileInput.click();
});
photoDropzone.addEventListener("keydown", (e) => {
  if (e.target !== photoDropzone) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    photoFileInput.click();
  }
});
photoDropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  photoDropzone.classList.add("dragover");
});
photoDropzone.addEventListener("dragleave", () => photoDropzone.classList.remove("dragover"));
photoDropzone.addEventListener("drop", async (e) => {
  e.preventDefault();
  photoDropzone.classList.remove("dragover");
  if (e.dataTransfer.files[0]) await handleFormPhotoFile(e.dataTransfer.files[0]);
});
photoFileInput.addEventListener("change", async (e) => {
  if (e.target.files[0]) await handleFormPhotoFile(e.target.files[0]);
});

async function handleFormPhotoFile(file) {
  try {
    state.pendingUploadDataUrl = await compressUploadedImage(file);
    uploadPreviewImg.src = state.pendingUploadDataUrl;
    uploadPreviewBox.hidden = false;
    showToast("Photo optimized & ready to save");
  } catch {
    showToast("Could not read image file. Please try JPG or PNG.");
  }
}

document.getElementById("clearUploadedPhotoBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  state.pendingUploadDataUrl = "";
  photoFileInput.value = "";
  uploadPreviewBox.hidden = true;
});

const sareeStockInput = document.getElementById("sareeStock");
const sareeStatusSelect = document.getElementById("sareeStatus");

sareeStatusSelect.addEventListener("change", () => {
  if (sareeStatusSelect.value === "Sold Out") sareeStockInput.value = "0";
  else if (sareeStatusSelect.value === "Only 1 Left") sareeStockInput.value = "1";
  else if (sareeStatusSelect.value === "In Stock" && Number(sareeStockInput.value) <= 1) sareeStockInput.value = "2";
});

sareeStockInput.addEventListener("input", () => {
  if (sareeStatusSelect.value === "Draft") return;
  const qty = Math.max(0, Math.floor(Number(sareeStockInput.value) || 0));
  sareeStatusSelect.value = deriveStatus(qty, "In Stock");
});

function resetSareeForm() {
  document.getElementById("sareeForm").reset();
  document.getElementById("editSareeId").value = "";
  document.getElementById("formHeading").textContent = "Add New Hand-Picked Saree";
  document.getElementById("saveSareeBtn").textContent = "Save & Publish to Storefront";
  document.getElementById("cancelEditBtn").hidden = true;
  state.pendingUploadDataUrl = "";
  uploadPreviewBox.hidden = true;
}

function loadSareeIntoForm(sareeId) {
  const s = state.sarees.find((item) => item.id === sareeId);
  if (!s) return;
  document.getElementById("editSareeId").value = s.id;
  document.getElementById("sareeName").value = s.name;
  document.getElementById("sareeSku").value = s.sku;
  document.getElementById("sareeWeave").value = s.weave;
  document.getElementById("sareeRegion").value = s.region;
  document.getElementById("sareeOccasion").value = s.occasion;
  document.getElementById("sareePrice").value = s.priceInr;
  const costEl = document.getElementById("sareeCostPrice");
  if (costEl) costEl.value = s.costPriceInr || "";
  document.getElementById("sareeStock").value = s.stock;
  document.getElementById("sareeStatus").value = s.status;
  document.getElementById("sareeDesc").value = s.description;
  document.getElementById("sareeCare").value = s.care;

  state.pendingUploadDataUrl = s.mainPhoto || "";
  if (state.pendingUploadDataUrl) {
    uploadPreviewImg.src = state.pendingUploadDataUrl;
    uploadPreviewBox.hidden = false;
  } else {
    uploadPreviewBox.hidden = true;
  }

  document.getElementById("formHeading").textContent = `Editing: ${s.name}`;
  document.getElementById("saveSareeBtn").textContent = "Update Listing Live";
  document.getElementById("cancelEditBtn").hidden = false;
  switchStudioTab("form");
}

document.getElementById("cancelEditBtn").addEventListener("click", () => {
  resetSareeForm();
  switchStudioTab("inventory");
});

document.getElementById("sareeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("editSareeId").value;
  const requestedStatus = sareeStatusSelect.value;
  let stock = Math.max(0, Math.floor(Number(sareeStockInput.value) || 0));
  if (requestedStatus === "Sold Out") stock = 0;
  const finalStatus = deriveStatus(stock, requestedStatus);
  const priceInr = Math.round(Number(document.getElementById("sareePrice").value));

  const payload = {
    name: document.getElementById("sareeName").value.trim(),
    sku: document.getElementById("sareeSku").value.trim(),
    weave: document.getElementById("sareeWeave").value,
    region: document.getElementById("sareeRegion").value.trim(),
    occasion: document.getElementById("sareeOccasion").value,
    priceInr,
    costPriceInr: Math.max(0, Math.round(Number(document.getElementById("sareeCostPrice")?.value) || 0)),
    stock,
    status: finalStatus,
    description: document.getElementById("sareeDesc").value.trim(),
    care: document.getElementById("sareeCare").value.trim(),
    mainPhoto: state.pendingUploadDataUrl,
  };

  if (!payload.name || !payload.sku || !payload.region || !payload.description || !payload.care) {
    showToast("Please fill in all required fields.");
    return;
  }
  if (!Number.isFinite(payload.priceInr) || payload.priceInr < 1000) {
    showToast("Please enter a valid price (₹1,000 or more).");
    return;
  }

  if (editId) {
    const existing = state.sarees.find((s) => s.id === editId);
    if (existing) Object.assign(existing, payload);
  } else {
    state.sarees.unshift({
      id: `PSM-${Date.now()}`,
      modelPhoto: "",
      modelPoseLabel: "Studio Editorial",
      createdAt: Date.now(),
      ...payload,
    });
  }

  const saved = persistAndSyncAll();
  if (saved) {
    showToast(editId ? `Updated "${payload.name}" live!` : `Added "${payload.name}" to storefront!`);
  }
  resetSareeForm();
  switchStudioTab("inventory");
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  if (!confirm("Restore original demo catalog and clear local test edits?")) return;
  state.sarees = structuredClone(INITIAL_SAREES);
  state.cart = [];
  state.wishlist = [];
  state.cardViews = {};
  state.lastOrder = null;
  state.aiDraft = {
    sareeId: "",
    sourceImage: "",
    pose: "Studio Editorial",
    generatedImage: "",
  };
  document.getElementById("aiUploadInput").value = "";
  resetSareeForm();
  resetAiApprovalGate();
  if (window.PSMStore) window.PSMStore.resetAllBusinessDemoData();
  saveToStorage(CONFIG.storageKeys.sarees, state.sarees);
  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  saveToStorage(CONFIG.storageKeys.wishlist, state.wishlist);
  if (persistAndSyncAll()) showToast("Demo catalog & khata restored");
  populateAiSareeDropdown();
  if (window.PSMBusiness) switchStudioTab("overview");
});

// ==========================================================================
// AI MODEL POSE STUDIO (SERVERLESS ARCHITECTURE HOOK + HUMAN APPROVAL GATE)
// ==========================================================================
const aiSareeSelect = document.getElementById("aiSareeSelect");
const aiBeforePreview = document.getElementById("aiBeforePreview");
const aiAfterPreview = document.getElementById("aiAfterPreview");
const aiStatusBanner = document.getElementById("aiStatusBanner");
const aiVerifyCheck = document.getElementById("aiVerifyCheck");
const approveMainBtn = document.getElementById("approveMainBtn");
const approveModelBtn = document.getElementById("approveModelBtn");

const generateAiBtn = document.getElementById("generateAiBtn");
const aiUploadInput = document.getElementById("aiUploadInput");
let aiGenToken = 0;

function populateAiSareeDropdown() {
  aiSareeSelect.innerHTML = state.sarees
    .map((s) => `<option value="${escapeHTML(s.id)}">${escapeHTML(s.name)} (${escapeHTML(s.sku)})</option>`)
    .join("");
  if (state.sarees.length > 0) {
    const hasCurrent = state.sarees.some((s) => s.id === state.aiDraft.sareeId);
    state.aiDraft.sareeId = hasCurrent ? state.aiDraft.sareeId : state.sarees[0].id;
    aiSareeSelect.value = state.aiDraft.sareeId;
    generateAiBtn.disabled = false;
    renderAiOriginalSlot();
  } else {
    state.aiDraft.sareeId = "";
    state.aiDraft.sourceImage = "";
    generateAiBtn.disabled = true;
    aiBeforePreview.innerHTML = `<div class="empty-stage">Add a saree listing first to use the AI Studio.</div>`;
    resetAiApprovalGate();
  }
}

function renderAiOriginalSlot() {
  const s = state.sarees.find((item) => item.id === aiSareeSelect.value);
  if (!s) return;
  state.aiDraft.sareeId = s.id;
  const imgSrc = sanitizeImageUrl(state.aiDraft.sourceImage || s.mainPhoto);
  aiBeforePreview.innerHTML = imgSrc
    ? `<img src="${imgSrc}" alt="Original saree photo" />`
    : buildSareeVisualHTML(s, "flat");
}

aiSareeSelect.addEventListener("change", () => {
  state.aiDraft.sourceImage = "";
  aiUploadInput.value = "";
  resetAiApprovalGate();
  renderAiOriginalSlot();
});

aiUploadInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    state.aiDraft.sourceImage = await compressUploadedImage(file);
    resetAiApprovalGate();
    renderAiOriginalSlot();
    showToast("Fresh saree photo loaded into AI Studio");
  } catch {
    aiUploadInput.value = "";
    showToast("Could not read image file. Please try JPG or PNG.");
  }
});

document.getElementById("aiPoseGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".pose-option");
  if (!btn) return;
  state.aiDraft.pose = btn.dataset.pose;
  document.querySelectorAll(".pose-option").forEach((b) => b.classList.toggle("active", b === btn));
});

function resetAiApprovalGate() {
  aiGenToken++;
  state.aiDraft.generatedImage = "";
  aiVerifyCheck.checked = false;
  aiVerifyCheck.disabled = true;
  approveMainBtn.disabled = true;
  approveModelBtn.disabled = true;
  generateAiBtn.disabled = state.sarees.length === 0;
  aiAfterPreview.innerHTML = `<div class="empty-stage">Waiting for preview generation...</div>`;
}

/*
 * SECURE SERVERLESS HOOK: generateAIModelImage()
 * Never put AI API keys in browser code. In production, swap the demo canvas
 * below for a POST request to your private serverless endpoint:
 *   const res = await fetch("/api/ai-pose", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ imageBase64: sourceImage, poseStyle, weave: saree.weave })
 *   });
 *   return (await res.json()).generatedImageUrl;
 */
async function generateAIModelImage({ sourceImage, saree, poseStyle }) {
  await new Promise((resolve) => setTimeout(resolve, 1400));

  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF6F0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let drewSource = false;
  if (sourceImage) {
    drewSource = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        // Cover-fit image into 648x468 frame without distorting aspect ratio
        const boxX = 36, boxY = 36, boxW = 648, boxH = 468;
        const imgRatio = img.width / img.height;
        const boxRatio = boxW / boxH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imgRatio > boxRatio) {
          sw = img.height * boxRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / boxRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, boxX, boxY, boxW, boxH);
        ctx.strokeStyle = "#A67C1E";
        ctx.lineWidth = 4;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = sourceImage;
    });
  }

  if (!drewSource) {
    ctx.fillStyle = "#6E0D19";
    ctx.fillRect(36, 36, 648, 468);
    ctx.strokeStyle = "#A67C1E";
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, 616, 436);
    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 34px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`${saree.weave} Editorial Drape`, 360, 245);
    ctx.font = "20px sans-serif";
    ctx.fillText(`Pose Setting: ${poseStyle}`, 360, 290);
  }

  ctx.fillStyle = "rgba(110, 13, 25, 0.88)";
  ctx.fillRect(36, 444, 648, 60);
  ctx.fillStyle = "#FAF6F0";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`AI STUDIO PREVIEW • ${poseStyle.toUpperCase()}`, 56, 480);

  try {
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    throw new Error("Canvas export blocked (open via localhost or HTTPS).");
  }
}

generateAiBtn.addEventListener("click", async () => {
  const saree = state.sarees.find((s) => s.id === state.aiDraft.sareeId);
  if (!saree) {
    showToast("Please select a saree listing first.");
    return;
  }

  resetAiApprovalGate();
  const activeToken = aiGenToken;
  generateAiBtn.disabled = true;
  aiStatusBanner.innerHTML = `Generating <strong>${escapeHTML(state.aiDraft.pose)}</strong> preview...`;
  aiAfterPreview.innerHTML = `<div class="ai-loading-shimmer">✦ Draping silk &amp; preserving zari...</div>`;

  try {
    const previewUrl = await generateAIModelImage({
      sourceImage: state.aiDraft.sourceImage || saree.mainPhoto,
      saree,
      poseStyle: state.aiDraft.pose,
    });
    if (activeToken !== aiGenToken) return;

    state.aiDraft.generatedImage = previewUrl;
    aiAfterPreview.innerHTML = `<img src="${sanitizeImageUrl(previewUrl)}" alt="AI Model Pose Preview" />`;
    aiStatusBanner.innerHTML = `Preview ready! Compare <strong>Original</strong> vs <strong>AI Preview</strong>, then verify below.`;
    aiVerifyCheck.disabled = false;
  } catch {
    if (activeToken !== aiGenToken) return;
    aiAfterPreview.innerHTML = `<div class="empty-stage">Preview generation failed. Please try again.</div>`;
    aiStatusBanner.textContent = "Could not generate preview. Please retry.";
  } finally {
    if (activeToken === aiGenToken) generateAiBtn.disabled = state.sarees.length === 0;
  }
});

aiVerifyCheck.addEventListener("change", () => {
  const approved = aiVerifyCheck.checked && Boolean(state.aiDraft.generatedImage);
  approveMainBtn.disabled = !approved;
  approveModelBtn.disabled = !approved;
});

function applyApprovedAiImage(asMain) {
  const saree = state.sarees.find((s) => s.id === state.aiDraft.sareeId);
  if (!saree || !state.aiDraft.generatedImage) return;

  if (asMain) saree.mainPhoto = state.aiDraft.generatedImage;
  else {
    saree.modelPhoto = state.aiDraft.generatedImage;
    saree.modelPoseLabel = state.aiDraft.pose;
    state.cardViews[saree.id] = "model";
  }
  if (persistAndSyncAll()) {
    showToast(asMain ? `Approved as Main Photo for "${saree.name}"` : `Approved as Model Pose View for "${saree.name}"`);
  }
}

approveMainBtn.addEventListener("click", () => applyApprovedAiImage(true));
approveModelBtn.addEventListener("click", () => applyApprovedAiImage(false));

// ==========================================================================
// KEYBOARD SHORTCUTS (Ctrl+K / ⌘K / Esc) & INITIAL BOOT
// ==========================================================================
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdModal.hidden ? openCmdPalette() : closeCmdPalette();
    return;
  }
  if (e.key === "Escape") {
    if (!cmdModal.hidden) closeCmdPalette();
    if (!authModal.hidden) closeAuthModal();
    if (!qvModal.hidden) closeQuickView();
    if (cartDrawer.classList.contains("open")) closeDrawer();
    if (window.PSMBusiness) {
      window.PSMBusiness.closeBizModal();
      window.PSMBusiness.closeAlertsDrawer();
    }
  }
});

document.getElementById("currentYear").textContent = new Date().getFullYear();
pruneUnavailableCartAndWishlist();
updateCurrencyUI();
syncWeaveChips();
updateCounters();
renderStorefront(false);
initSilkReveal();
initTrustCountUp();
if (window.PSMBusiness) {
  window.PSMBusiness.init({
    formatPrice,
    showToast,
    syncBodyScrollLock,
    switchStudioTab,
    getSarees: () => state.sarees,
    replaceSarees: (list) => {
      state.sarees = list;
      saveToStorage(CONFIG.storageKeys.sarees, state.sarees);
    },
    deductSareeStock: (sareeId, qty, reason) => {
      const s = state.sarees.find((item) => item.id === sareeId);
      if (!s) return;
      s.stock = Math.max(0, Number(s.stock) - qty);
      s.status = deriveStatus(s.stock, s.status);
      if (window.PSMStore) window.PSMStore.addStockLog({ sareeId: s.id, sku: s.sku, delta: -qty, reason });
    },
    syncAll: () => persistAndSyncAll(),
  });
  switchStudioTab("overview");
}

// Open Quick View if loaded via a shared #saree-<id> deep link
if (window.location.hash.startsWith("#saree-")) {
  const sharedId = decodeURIComponent(window.location.hash.slice("#saree-".length));
  const sharedSaree = state.sarees.find((s) => s.id === sharedId && s.status !== "Draft");
  if (sharedSaree) openQuickView(sharedSaree.id);
}