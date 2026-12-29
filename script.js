/* ==========================================================================
   PADMAJA SAREE MANDIR — 360° STOREFRONT + SELLER STUDIO ENGINE
   (Audited & fixed for smooth operation, security, and zero runtime bugs)
   ========================================================================== */

// 1. STORE CONFIGURATION (Update with Padmaja's live details when launching)
const CONFIG = {
  whatsappNumber: "919876543210", // Country code + number, no "+" or spaces
  usdExchangeRate: 84, // 1 USD ≈ ₹84 (In production, fetch daily rate via backend)
  paymentLinkUrl: "https://razorpay.me/@padmajasareemandir",
  storageKeys: {
    sarees: "psm_sarees_v2",
    cart: "psm_cart_v2",
    wishlist: "psm_wishlist_v2",
    currency: "psm_currency_v2",
  },
};

// 2. INITIAL CURATED DEMO CATALOG (Saved to localStorage on first load)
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
      "Handwoven three-ply pure mulberry silk with traditional temple zari border, grand bridal pallu, and unstitched matching crimson blouse.",
    care: "Dry clean only. Store wrapped in unbleached muslin cloth; refold every 3 months.",
    mainPhoto: "",
    modelPhoto: "",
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
      "Intricate antique gold kadwa jaal woven across luminous sindoor-crimson katan silk—personally selected from fifth-generation Varanasi weavers.",
    care: "Dry clean only. Avoid direct perfume spray on metallic zari threads.",
    mainPhoto: "",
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
      "Precision resist-dyed geometric double ikat patterns framed by an authentic burnished zari border. Feather-light and breathable for all-day celebrations.",
    care: "Dry clean recommended. Steam iron on low silk setting from the reverse side.",
    mainPhoto: "",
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
      "Signature interlocked kuttu craftsmanship pairing a fluid ceremonial crimson drape with a rich antique gold temple border.",
    care: "Dry clean only. Air in shade for 20 minutes after wearing before folding.",
    mainPhoto: "",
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
      "Gossamer-light Chanderi silk tissue infused with subtle golden ashrafi motifs—designed for graceful modern evening receptions.",
    care: "Gentle dry clean only. Hang on padded hangers only briefly.",
    mainPhoto: "",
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
      "Sheer pure mulberry organza finished with delicate gold dabka zardozi scallops. Currently archived—inquire on WhatsApp for similar curated pieces.",
    care: "Professional dry clean only. Store flat in tissue paper.",
    mainPhoto: "",
    modelPhoto: "",
    modelPoseLabel: "Studio Editorial",
    createdAt: 1735400000001,
  },
];

// 3. SAFE CLONE, STORAGE, SANITIZATION & MATH UTILITIES
function deepClone(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return deepClone(fallback);
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return deepClone(fallback);
    return parsed;
  } catch {
    return deepClone(fallback);
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("Storage full! Try using a smaller photo or resetting demo data.");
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

function safeImageSrc(src = "") {
  if (typeof src !== "string") return "";
  const trimmed = src.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("./")
  ) {
    return escapeHTML(trimmed);
  }
  return "";
}

// 4. APPLICATION STATE
const state = {
  sarees: loadFromStorage(CONFIG.storageKeys.sarees, INITIAL_SAREES),
  cart: loadFromStorage(CONFIG.storageKeys.cart, []),
  wishlist: loadFromStorage(CONFIG.storageKeys.wishlist, []),
  currency: loadFromStorage(CONFIG.storageKeys.currency, "INR") === "USD" ? "USD" : "INR",
  cardViews: {}, // Tracks 'flat' or 'model' per saree card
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

function formatPrice(inrAmount) {
  const safeAmount = Math.max(0, Number(inrAmount) || 0);
  if (state.currency === "USD") {
    const usd = Math.round(safeAmount / CONFIG.usdExchangeRate);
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
  }).format(safeAmount);
}

// Compute realistic EMI (3 & 6 months = 0% No-Cost EMI; 9 & 12 months = 12% p.a. demo rate)
function calculateEmiPlan(inrTotal, months) {
  const safeTotal = Math.max(0, Number(inrTotal) || 0);
  if (safeTotal === 0) {
    return { months, monthlyInr: 0, totalInr: 0, label: months <= 6 ? "No-Cost EMI (0%)" : "12% p.a. Standard EMI" };
  }
  const isNoCost = months <= 6;
  const annualRate = isNoCost ? 0 : 0.12;
  if (annualRate === 0) {
    return {
      months,
      monthlyInr: Math.ceil(safeTotal / months),
      totalInr: safeTotal,
      label: "No-Cost EMI (0%)",
    };
  }
  const r = annualRate / 12;
  const emi = (safeTotal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const monthlyInr = Math.ceil(emi);
  return {
    months,
    monthlyInr,
    totalInr: monthlyInr * months,
    label: "12% p.a. Standard EMI",
  };
}

function deriveStatus(stock, requestedStatus) {
  if (requestedStatus === "Draft") return "Draft";
  if (stock <= 0) return "Sold Out";
  if (stock === 1) return "Only 1 Left";
  return "In Stock";
}

function openWhatsApp(message) {
  const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

// Toast feedback
let toastTimer;
const toastEl = document.getElementById("silkToast");
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2700);
}

// ==========================================================================
// SILK PAGE AI EFFECT: FLUID SCROLL REVEAL & HERO PARALLAX
// ==========================================================================
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initSilkReveal() {
  const revealEls = document.querySelectorAll(".silk-reveal:not(.is-visible)");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => observer.observe(el));
}

const heroSection = document.getElementById("heroSection");
const parallaxFrame = document.getElementById("parallaxFrame");
if (!prefersReducedMotion && heroSection && parallaxFrame) {
  let parallaxRaf = null;
  heroSection.addEventListener("mousemove", (e) => {
    if (parallaxRaf) return;
    parallaxRaf = requestAnimationFrame(() => {
      const rect = heroSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      parallaxFrame.style.transform = `translate3d(${x * -12}px, ${y * -10}px, 0)`;
      parallaxRaf = null;
    });
  });
  heroSection.addEventListener("mouseleave", () => {
    parallaxFrame.style.transform = "translate3d(0, 0, 0)";
  });
}

// ==========================================================================
// VISUAL RENDERER FOR SAREE PHOTO OR LUXURY SILK PLACEHOLDER
// ==========================================================================
function buildSareeVisualHTML(saree, viewMode = "flat") {
  const rawImg = viewMode === "model" ? saree.modelPhoto : saree.mainPhoto;
  const chosenImg = safeImageSrc(rawImg);
  if (chosenImg) {
    return `<img src="${chosenImg}" alt="${escapeHTML(saree.name)} (${escapeHTML(viewMode)} view)" class="saree-real-img" />`;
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
// CUSTOMER STOREFRONT: SEARCH, FILTER, SORT & RENDER
// ==========================================================================
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const weaveFilter = document.getElementById("weaveFilter");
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
      `${s.name} ${s.sku} ${s.weave} ${s.region} ${s.occasion} ${s.description}`
        .toLowerCase()
        .includes(q)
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

function renderStorefront() {
  const list = getFilteredSarees();
  resultsCount.textContent = `Showing ${list.length} hand-picked ${list.length === 1 ? "saree" : "sarees"}`;

  if (list.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-catalog">
        <h3 style="font-family: var(--font-display); font-size: 1.75rem;">No matching sarees found</h3>
        <p style="margin: 0.5rem 0 1rem; color: var(--crimson-78);">Try clearing one of your filters or book a live WhatsApp video drape for bespoke pieces.</p>
        <button type="button" class="btn btn-outline btn-sm" data-reset-filters="true">Reset All Filters</button>
      </div>
    `;
    return;
  }

  productGrid.innerHTML = list
    .map((saree) => {
      const viewMode = state.cardViews[saree.id] || "flat";
      const isSaved = state.wishlist.includes(saree.id);
      const isSoldOut = saree.stock <= 0 || saree.status === "Sold Out";
      const badgeLabel = isSoldOut
        ? "Sold Out"
        : saree.stock === 1
        ? "Only 1 Hand-Picked Piece"
        : "Padmaja’s Pick";
      const emi = calculateEmiPlan(saree.priceInr, 6);

      return `
        <article class="saree-card silk-reveal is-visible" data-id="${escapeHTML(saree.id)}">
          <div class="card-media">
            <div class="card-media-inner" data-quickview="${escapeHTML(saree.id)}">
              <span class="stock-badge ${isSoldOut ? "badge-soldout" : ""}">${badgeLabel}</span>
              ${buildSareeVisualHTML(saree, viewMode)}
            </div>

            <button
              type="button"
              class="wishlist-fab ${isSaved ? "saved" : ""}"
              data-wishlist="${escapeHTML(saree.id)}"
              aria-label="${isSaved ? "Remove from wishlist" : "Save to wishlist"}"
              title="${isSaved ? "Saved in Wishlist" : "Save to Wishlist"}"
            >
              ${isSaved ? "&#9829;" : "&#9825;"}
            </button>

            <div class="view-swap-bar" role="group" aria-label="Switch saree photo view">
              <button type="button" class="view-pill ${viewMode === "flat" ? "active" : ""}" data-view-id="${escapeHTML(saree.id)}" data-view-mode="flat">
                Flat-Lay
              </button>
              <button type="button" class="view-pill ${viewMode === "model" ? "active" : ""}" data-view-id="${escapeHTML(saree.id)}" data-view-mode="model">
                Model Pose
              </button>
            </div>
          </div>

          <div class="card-body">
            <div class="card-meta">
              <span class="weave-origin">${escapeHTML(saree.weave)} &bull; ${escapeHTML(saree.occasion)}</span>
              <span class="price">${formatPrice(saree.priceInr)}</span>
            </div>

            <h3 class="card-title" data-quickview="${escapeHTML(saree.id)}">${escapeHTML(saree.name)}</h3>

            <div class="emi-teaser">
              From ${formatPrice(emi.monthlyInr)}/mo &bull; No-Cost EMI
            </div>

            <p class="card-note">${escapeHTML(saree.description)}</p>

            <div class="card-actions">
              <button
                type="button"
                class="btn btn-primary btn-sm zari-shimmer"
                data-add-cart="${escapeHTML(saree.id)}"
                ${isSoldOut ? "disabled" : ""}
              >
                ${isSoldOut ? "Sold Out" : "Add to Bag"}
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-quickview="${escapeHTML(saree.id)}"
              >
                Quick View
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function resetStoreFilters() {
  searchInput.value = "";
  weaveFilter.value = "all";
  occasionFilter.value = "all";
  priceFilter.value = "all";
  sortSelect.value = "featured";
  inStockOnly.checked = false;
  renderStorefront();
}

[searchInput, weaveFilter, occasionFilter, priceFilter, sortSelect, inStockOnly].forEach((el) =>
  el.addEventListener("input", renderStorefront)
);
document.getElementById("clearFiltersBtn").addEventListener("click", resetStoreFilters);

// Delegated clicks inside Product Grid (CSP-safe — no inline onclick)
productGrid.addEventListener("click", (e) => {
  if (e.target.closest("[data-reset-filters]")) {
    resetStoreFilters();
    return;
  }

  const viewBtn = e.target.closest("[data-view-id]");
  if (viewBtn) {
    state.cardViews[viewBtn.dataset.viewId] = viewBtn.dataset.viewMode;
    renderStorefront();
    return;
  }

  const wishBtn = e.target.closest("[data-wishlist]");
  if (wishBtn) {
    toggleWishlist(wishBtn.dataset.wishlist);
    return;
  }

  const addBtn = e.target.closest("[data-add-cart]");
  if (addBtn) {
    addToCart(addBtn.dataset.addCart);
    return;
  }

  const qvTrigger = e.target.closest("[data-quickview]");
  if (qvTrigger) {
    openQuickView(qvTrigger.dataset.quickview);
  }
});

// ==========================================================================
// QUICK-VIEW PRODUCT MODAL
// ==========================================================================
const qvBackdrop = document.getElementById("qvBackdrop");
const qvModal = document.getElementById("quickViewModal");
const qvContent = document.getElementById("qvContent");
let activeQvId = null;

function openQuickView(sareeId) {
  const saree = state.sarees.find((s) => s.id === sareeId);
  if (!saree) return;
  activeQvId = sareeId;
  renderQuickView(saree);
  qvBackdrop.hidden = false;
  qvModal.hidden = false;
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
        <span class="section-kicker">${escapeHTML(saree.weave)} &bull; ${escapeHTML(saree.region)} &bull; SKU: ${escapeHTML(saree.sku)}</span>
        <h2 id="qvTitle" style="font-family: var(--font-display); font-size: 2rem; line-height: 1.15;">${escapeHTML(saree.name)}</h2>
        <div style="display:flex; align-items:baseline; gap:0.85rem; margin-top: 0.65rem; flex-wrap:wrap;">
          <strong class="price" style="font-size: 1.8rem;">${formatPrice(saree.priceInr)}</strong>
          <span class="demo-badge">${isSoldOut ? "Sold Out" : saree.stock === 1 ? "Only 1 Piece Available" : `${saree.stock} In Stock`}</span>
        </div>
        <p class="emi-teaser" style="margin-top: 0.3rem;">No-Cost EMI from ${formatPrice(emi6.monthlyInr)}/month (3 &amp; 6 months) &bull; Standard 9 &amp; 12 mo available</p>

        <p style="font-size: 0.88rem; color: var(--crimson-78); margin-top: 0.75rem;">${escapeHTML(saree.description)}</p>

        <div class="qv-specs">
          <div><strong>Occasion:</strong> ${escapeHTML(saree.occasion)}</div>
          <div><strong>Care:</strong> ${escapeHTML(saree.care)}</div>
          <div><strong>Authenticity:</strong> Personally hand-picked by Padmaja</div>
        </div>

        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          <button type="button" class="btn btn-primary zari-shimmer full-width" id="qvAddBtn" ${isSoldOut ? "disabled" : ""}>
            ${isSoldOut ? "Currently Sold Out" : "Add to Shopping Bag"}
          </button>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qvWishBtn">
              ${isSaved ? "&#9829; Saved in Wishlist" : "&#9825; Save to Wishlist"}
            </button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qvWaBtn">
              WhatsApp Video Drape
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("qvFlatBtn").addEventListener("click", () => {
    state.cardViews[saree.id] = "flat";
    renderQuickView(saree);
    renderStorefront();
  });
  document.getElementById("qvModelBtn").addEventListener("click", () => {
    state.cardViews[saree.id] = "model";
    renderQuickView(saree);
    renderStorefront();
  });
  document.getElementById("qvAddBtn").addEventListener("click", () => {
    addToCart(saree.id);
    closeQuickView();
  });
  document.getElementById("qvWishBtn").addEventListener("click", () => {
    toggleWishlist(saree.id);
    renderQuickView(saree);
  });
  document.getElementById("qvWaBtn").addEventListener("click", () => {
    openWhatsApp(
      `Namaste Padmaja Saree Mandir! I would love a live video drape or close-up for:\n• ${saree.name} (SKU: ${saree.sku}) — ${formatPrice(saree.priceInr)}`
    );
  });
}

function closeQuickView() {
  qvBackdrop.hidden = true;
  qvModal.hidden = true;
  activeQvId = null;
}
document.getElementById("closeQuickViewBtn").addEventListener("click", closeQuickView);
qvBackdrop.addEventListener("click", closeQuickView);

// ==========================================================================
// WISHLIST & CART MANAGEMENT (WITH LIVE STOCK VALIDATION)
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
  renderStorefront();
  renderWishlistPanel();
}

function addToCart(sareeId) {
  const saree = state.sarees.find((s) => s.id === sareeId);
  if (!saree || saree.stock <= 0 || saree.status === "Sold Out") {
    showToast("This hand-picked saree is currently sold out.");
    return;
  }

  const existing = state.cart.find((item) => item.id === sareeId);
  const nextQty = existing ? existing.qty + 1 : 1;

  if (nextQty > saree.stock) {
    showToast(`Only ${saree.stock} piece${saree.stock > 1 ? "s" : ""} available in stock.`);
    return;
  }

  if (existing) {
    existing.qty = nextQty;
  } else {
    state.cart.push({ id: sareeId, qty: 1 });
  }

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
  if (target <= 0) {
    state.cart = state.cart.filter((c) => c.id !== sareeId);
  } else if (target > saree.stock) {
    showToast(`Maximum available stock reached (${saree.stock} left).`);
    return;
  } else {
    item.qty = target;
  }

  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  updateCounters();
  renderBagPanel();
}

function getCartDetails() {
  const validItems = [];
  let totalInr = 0;

  state.cart.forEach((entry) => {
    const saree = state.sarees.find((s) => s.id === entry.id);
    if (saree && saree.stock > 0 && saree.status !== "Sold Out" && saree.status !== "Draft") {
      const safeQty = Math.min(Math.max(1, Number(entry.qty) || 1), saree.stock);
      entry.qty = safeQty;
      validItems.push({ saree, qty: safeQty });
      totalInr += saree.priceInr * safeQty;
    }
  });

  return { validItems, totalInr };
}

function updateCounters() {
  const { validItems } = getCartDetails();
  const bagCount = validItems.reduce((sum, i) => sum + i.qty, 0);
  const wishCount = state.wishlist.filter((id) => state.sarees.some((s) => s.id === id)).length;

  document.getElementById("cartCount").textContent = bagCount;
  document.getElementById("drawerBagTabCount").textContent = bagCount;
  document.getElementById("wishlistCount").textContent = wishCount;
  document.getElementById("drawerWishTabCount").textContent = wishCount;
}

// ==========================================================================
// SLIDE-OUT DRAWER (BAG, WISHLIST, CHECKOUT & ORDER CONFIRMATION)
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

let drawerCloseTimer = null;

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
  } else if (panelName === "confirmation") {
    drawerKicker.textContent = "THANK YOU";
    drawerTitle.textContent = "Order Confirmed";
    confirmationPanel.hidden = false;
  }
}

function openDrawer(panelName = "bag") {
  clearTimeout(drawerCloseTimer);
  switchDrawerPanel(panelName);
  drawerBackdrop.hidden = false;
  cartDrawer.setAttribute("aria-hidden", "false");
  document.getElementById("openCartBtn").setAttribute("aria-expanded", "true");
  requestAnimationFrame(() => cartDrawer.classList.add("open"));
}

function closeDrawer() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.getElementById("openCartBtn").setAttribute("aria-expanded", "false");
  clearTimeout(drawerCloseTimer);
  drawerCloseTimer = setTimeout(() => {
    drawerBackdrop.hidden = true;
  }, 420);
}

document.getElementById("openCartBtn").addEventListener("click", () => openDrawer("bag"));
document.getElementById("openWishlistBtn").addEventListener("click", () => openDrawer("wishlist"));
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
  if (totalInr > 0) {
    const emi = calculateEmiPlan(totalInr, 6);
    emiTeaser.textContent = `Or pay ${formatPrice(emi.monthlyInr)}/mo with 6-month No-Cost EMI`;
  } else {
    emiTeaser.textContent = "";
  }

  if (validItems.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1rem; color: var(--crimson-78);">
        <p style="font-family: var(--font-display); font-size: 1.4rem;">Your bag is currently empty</p>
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
        <div style="flex: 1;">
          <div class="cart-item-title">${escapeHTML(saree.name)}</div>
          <div class="cart-item-sub">${escapeHTML(saree.weave)} &bull; Stock left: ${saree.stock}</div>
          <div class="cart-item-controls">
            <button type="button" class="qty-btn" data-bag-dec="${escapeHTML(saree.id)}" aria-label="Decrease quantity">&minus;</button>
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
  const savedSarees = state.sarees.filter((s) => state.wishlist.includes(s.id));

  if (savedSarees.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1rem; color: var(--crimson-78);">
        <p style="font-family: var(--font-display); font-size: 1.4rem;">No saved sarees yet</p>
        <p style="font-size: 0.84rem; margin-top: 0.4rem;">Tap the heart icon on any saree to compare your favorites.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = savedSarees
    .map((s) => {
      const soldOut = s.stock <= 0 || s.status === "Sold Out" || s.status === "Draft";
      return `
        <div class="cart-item">
          <div style="flex:1;">
            <div class="cart-item-title">${escapeHTML(s.name)}</div>
            <div class="cart-item-sub">${escapeHTML(s.weave)} &bull; ${formatPrice(s.priceInr)}</div>
            <div class="cart-item-controls">
              <button type="button" class="btn btn-primary btn-xs" data-wish-add="${escapeHTML(s.id)}" ${soldOut ? "disabled" : ""}>
                ${soldOut ? (s.status === "Draft" ? "Unavailable" : "Sold Out") : "Move to Bag"}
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
// CHECKOUT & PAYMENT METHOD SWITCHER (UPI / CARD / EMI / PAY LINK / WHATSAPP)
// ==========================================================================
document.getElementById("proceedToCheckoutBtn").addEventListener("click", () => {
  const { validItems } = getCartDetails();
  if (validItems.length === 0) return;
  switchDrawerPanel("checkout");
});
document.getElementById("backToBagBtn").addEventListener("click", () => switchDrawerPanel("bag"));

document.getElementById("paymentMethodGroup").addEventListener("click", (e) => {
  const btn = e.target.closest(".pay-option");
  if (!btn) return;
  state.activePaymentMethod = btn.dataset.method;
  document.querySelectorAll(".pay-option").forEach((b) => b.classList.toggle("active", b === btn));
  renderPaymentDetails();
});

function renderPaymentDetails() {
  const box = document.getElementById("paymentDetailsBox");
  const { totalInr } = getCartDetails();
  document.getElementById("checkoutTotalDisplay").textContent = formatPrice(totalInr);

  const method = state.activePaymentMethod;
  if (method === "UPI") {
    box.innerHTML = `
      <strong>Instant UPI (GPay / PhonePe / Paytm / BHIM)</strong>
      <input type="text" placeholder="Enter UPI ID (e.g., name@okaxis) — Demo only" />
      <small>Production hook: Trigger Razorpay UPI Intent / QR Checkout modal.</small>
    `;
  } else if (method === "Card") {
    box.innerHTML = `
      <strong>Indian &amp; International Credit / Debit Cards</strong>
      <input type="text" placeholder="Card Number (Demo — Do not enter real card)" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
        <input type="text" placeholder="MM / YY" />
        <input type="text" placeholder="CVV" />
      </div>
      <small>Production hook: Mount Stripe Elements or Razorpay Hosted Checkout for PCI compliance.</small>
    `;
  } else if (method === "EMI") {
    const tenures = [3, 6, 9, 12];
    const rows = tenures
      .map((m) => {
        const plan = calculateEmiPlan(totalInr, m);
        const checked = state.selectedEmiMonths === m ? "checked" : "";
        return `
          <tr>
            <td>
              <label style="display:flex; align-items:center; gap:0.35rem; cursor:pointer;">
                <input type="radio" name="emiTenure" value="${m}" ${checked} />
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
      <small>Production hook: Enable Razorpay Card / Cardless EMI in live checkout config.</small>
    `;

    box.querySelectorAll('input[name="emiTenure"]').forEach((radio) => {
      radio.addEventListener("change", (ev) => {
        state.selectedEmiMonths = Number(ev.target.value);
      });
    });
  } else if (method === "Payment Link") {
    box.innerHTML = `
      <strong>Razorpay / Stripe Hosted Payment Link</strong>
      <p>We reserve your hand-picked saree and open Padmaja’s verified hosted payment page for safe INR or USD settlement.</p>
    `;
  } else {
    box.innerHTML = `
      <strong>WhatsApp Video Drape &amp; Personal Order</strong>
      <p>Place your reservation now and immediately open WhatsApp with your itemized bag to see a quick video drape before paying.</p>
    `;
  }
}

/*
 * PRODUCTION PAYMENT GATEWAY INTEGRATION HOOK (RAZORPAY / STRIPE)
 * --------------------------------------------------------------------------
 * When moving from Demo Mode to Live Payments:
 * 1. Send cart item IDs to your secure backend (/api/create-order).
 * 2. Backend verifies prices & live stock from Supabase/Firebase.
 * 3. Backend creates a Razorpay Order ID (or Stripe Checkout Session).
 * 4. Open Razorpay Checkout (with UPI, Cards & EMI enabled) or redirect to Stripe.
 * 5. Only deduct final stock via verified Webhook after payment succeeds.
 */
document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const { validItems, totalInr } = getCartDetails();
  if (validItems.length === 0) return;

  const customer = {
    name: document.getElementById("custName").value.trim(),
    phone: document.getElementById("custPhone").value.trim(),
    email: document.getElementById("custEmail").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
  };

  validItems.forEach(({ saree, qty }) => {
    saree.stock = Math.max(0, saree.stock - qty);
    saree.status = deriveStatus(saree.stock, saree.status);
  });
  saveToStorage(CONFIG.storageKeys.sarees, state.sarees);

  const orderId = `PSM-${Date.now().toString().slice(-6)}`;
  const paymentSummary =
    state.activePaymentMethod === "EMI"
      ? `EMI (${state.selectedEmiMonths} Months)`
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
    totalInr,
    paymentSummary,
  };

  state.cart = [];
  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  e.target.reset();
  updateCounters();
  renderStorefront();
  renderSellerDashboard();

  renderOrderConfirmation(state.lastOrder);
  switchDrawerPanel("confirmation");
  showToast(`Demo Order ${orderId} confirmed!`);

  if (state.activePaymentMethod === "Payment Link") {
    window.open(CONFIG.paymentLinkUrl, "_blank", "noopener,noreferrer");
  } else if (state.activePaymentMethod === "WhatsApp") {
    const textLines = state.lastOrder.items
      .map((i, idx) => `${idx + 1}. ${i.name} (${i.sku}) × ${i.qty} — ${formatPrice(i.lineInr)}`)
      .join("\n");
    openWhatsApp(
      `Namaste Padmaja Saree Mandir! My reservation reference is ${orderId}.\n\nItems:\n${textLines}\n\nTotal: ${formatPrice(totalInr)}\nCustomer: ${customer.name}\nAddress: ${customer.address}`
    );
  }
});

function renderOrderConfirmation(order) {
  const container = document.getElementById("confirmationContent");
  const itemLines = order.items
    .map(
      (i) =>
        `<div class="summary-row"><span>${escapeHTML(i.name)} &times; ${i.qty}</span><strong>${formatPrice(i.lineInr)}</strong></div>`
    )
    .join("");

  container.innerHTML = `
    <div class="confirm-card">
      <span class="demo-badge" style="align-self:flex-start;">Order Reference: ${escapeHTML(order.orderId)}</span>
      <h3 style="font-family: var(--font-display); font-size: 1.7rem; line-height: 1.15;">
        Thank you, ${escapeHTML(order.customer.name)}!
      </h3>
      <p style="font-size: 0.84rem; color: var(--crimson-78);">
        Your hand-picked curation has been reserved and stock has been updated live.
      </p>
      <div style="border-top: 1px solid var(--gold-22); padding-top: 0.75rem;">
        ${itemLines}
        <div class="summary-row summary-total">
          <span>Total (${escapeHTML(order.paymentSummary)})</span>
          <strong>${formatPrice(order.totalInr)}</strong>
        </div>
      </div>
      <p style="font-size: 0.78rem; color: var(--crimson-78);">
        <strong>Delivering to:</strong> ${escapeHTML(order.customer.address)}
      </p>
    </div>

    <button type="button" class="btn btn-primary zari-shimmer full-width" id="sendOrderWaBtn">
      Send Order Copy on WhatsApp &rarr;
    </button>
    <button type="button" class="btn btn-outline full-width" id="continueShopBtn">
      Continue Exploring Sarees
    </button>
  `;

  document.getElementById("sendOrderWaBtn").addEventListener("click", () => {
    const textLines = order.items
      .map((i, idx) => `${idx + 1}. ${i.name} (${i.sku}) × ${i.qty} — ${formatPrice(i.lineInr)}`)
      .join("\n");
    openWhatsApp(
      `Namaste Padmaja Saree Mandir! My order reference is ${order.orderId}.\n\nItems:\n${textLines}\n\nTotal: ${formatPrice(order.totalInr)}\nPayment: ${order.paymentSummary}\nCustomer: ${order.customer.name}\nAddress: ${order.customer.address}`
    );
  });

  document.getElementById("continueShopBtn").addEventListener("click", closeDrawer);
}

// ==========================================================================
// CURRENCY TOGGLE & LIVE VIDEO DRAPE FORM
// ==========================================================================
const currencyBtn = document.getElementById("currencyToggleBtn");
function updateCurrencyUI() {
  currencyBtn.textContent = state.currency === "INR" ? "₹ INR" : "$ USD";
}

currencyBtn.addEventListener("click", () => {
  state.currency = state.currency === "INR" ? "USD" : "INR";
  saveToStorage(CONFIG.storageKeys.currency, state.currency);
  updateCurrencyUI();
  renderStorefront();
  renderBagPanel();
  renderWishlistPanel();
  if (!checkoutPanel.hidden) renderPaymentDetails();
  if (!sellerStudioView.hidden) renderSellerDashboard();
  if (activeQvId) {
    const s = state.sarees.find((item) => item.id === activeQvId);
    if (s) renderQuickView(s);
  }
  showToast(`Switched prices to ${state.currency}`);
});

document.getElementById("videoDrapeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("drapeName").value.trim();
  const occasion = document.getElementById("drapeOccasion").value;
  const slot = document.getElementById("drapeSlot").value;
  openWhatsApp(
    `Namaste Padmaja Saree Mandir! My name is ${name}. I would like to book a complimentary 15-minute live WhatsApp video drape.\n• Occasion: ${occasion}\n• Preferred Time: ${slot}`
  );
  e.target.reset();
});

// ==========================================================================
// SELLER STUDIO: TOGGLE, LIVE KPIs, CRUD, PHOTO UPLOAD & AI POSE STUDIO
// ==========================================================================
const storefrontView = document.getElementById("storefrontView");
const sellerStudioView = document.getElementById("sellerStudioView");
const toggleSellerBtn = document.getElementById("toggleSellerBtn");

function setSellerMode(isSeller) {
  storefrontView.hidden = isSeller;
  sellerStudioView.hidden = !isSeller;
  toggleSellerBtn.setAttribute("aria-pressed", String(isSeller));
  toggleSellerBtn.textContent = isSeller ? "← Storefront" : "Seller Studio";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (isSeller) {
    renderSellerDashboard();
    populateAiSareeDropdown();
  } else {
    renderStorefront();
    initSilkReveal();
  }
}

toggleSellerBtn.addEventListener("click", () => setSellerMode(sellerStudioView.hidden));
document.getElementById("backToStoreBtn").addEventListener("click", () => setSellerMode(false));
document.getElementById("brandHomeLink").addEventListener("click", () => {
  if (!sellerStudioView.hidden) setSellerMode(false);
});

// Smoothly exit Seller Studio when clicking any storefront anchor link
document.querySelectorAll('.nav-links a[href^="#"], .footer-links a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    if (!sellerStudioView.hidden) {
      e.preventDefault();
      const targetId = link.getAttribute("href");
      setSellerMode(false);
      setTimeout(() => {
        const target = document.querySelector(targetId);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  });
});

// Seller Sub-Tab Switching
const studioTabBtns = document.querySelectorAll(".studio-tab-btn");
const studioPanels = {
  inventory: document.getElementById("studioInventoryTab"),
  form: document.getElementById("studioFormTab"),
  ai: document.getElementById("studioAiTab"),
};

function switchStudioTab(tabKey) {
  studioTabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.studioTab === tabKey));
  Object.entries(studioPanels).forEach(([k, panel]) => (panel.hidden = k !== tabKey));
  if (tabKey === "ai") populateAiSareeDropdown();
}

studioTabBtns.forEach((btn) =>
  btn.addEventListener("click", () => switchStudioTab(btn.dataset.studioTab))
);
document.getElementById("jumpToAddBtn").addEventListener("click", () => {
  resetSareeForm();
  switchStudioTab("form");
});

// Render Seller KPIs & Live Inventory List
function renderSellerDashboard() {
  const total = state.sarees.length;
  const published = state.sarees.filter((s) => s.status !== "Draft").length;
  const lowStock = state.sarees.filter((s) => s.stock === 1 && s.status !== "Draft").length;
  const soldOut = state.sarees.filter((s) => s.stock <= 0 || s.status === "Sold Out").length;

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiPublished").textContent = published;
  document.getElementById("kpiLowStock").textContent = lowStock;
  document.getElementById("kpiSoldOut").textContent = soldOut;

  const listEl = document.getElementById("sellerInventoryList");
  if (state.sarees.length === 0) {
    listEl.innerHTML = `<div class="empty-catalog"><p>No sarees in inventory yet. Click <strong>+ Add New Saree</strong> to list your first heirloom.</p></div>`;
    return;
  }

  listEl.innerHTML = state.sarees
    .map((s) => {
      const safeThumb = safeImageSrc(s.mainPhoto);
      const thumb = safeThumb
        ? `<img src="${safeThumb}" alt="${escapeHTML(s.name)}" />`
        : `<div class="inv-thumb-art">${escapeHTML(s.weave.slice(0, 3).toUpperCase())}</div>`;
      const isSold = s.stock <= 0 || s.status === "Sold Out";

      return `
        <div class="inv-row">
          <div class="inv-thumb">${thumb}</div>
          <div class="inv-info">
            <strong>${escapeHTML(s.name)}</strong>
            <div class="inv-meta">
              SKU: ${escapeHTML(s.sku)} &bull; ${escapeHTML(s.weave)} (${escapeHTML(s.occasion)}) &bull;
              <strong>${formatPrice(s.priceInr)}</strong> &bull;
              <span class="demo-badge">${escapeHTML(s.status)}</span>
            </div>
          </div>

          <div class="inv-stock-ctrl">
            <button type="button" class="qty-btn" data-inv-dec="${escapeHTML(s.id)}" aria-label="Decrease stock">&minus;</button>
            <strong style="min-width: 24px; text-align:center;">${s.stock}</strong>
            <button type="button" class="qty-btn" data-inv-inc="${escapeHTML(s.id)}" aria-label="Increase stock">+</button>
          </div>

          <div class="inv-actions">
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

  const toggle = e.target.closest("[data-inv-toggle]");
  if (toggle) {
    const s = state.sarees.find((item) => item.id === toggle.dataset.invToggle);
    if (!s) return;
    if (s.stock <= 0 || s.status === "Sold Out" || s.status === "Draft") {
      s.stock = Math.max(1, s.stock);
      s.status = deriveStatus(s.stock, "In Stock");
      showToast(`Published "${s.name}" live on storefront`);
    } else {
      s.stock = 0;
      s.status = "Sold Out";
      showToast(`Marked "${s.name}" as Sold Out`);
    }
    persistAndSyncAll();
    return;
  }

  const edit = e.target.closest("[data-inv-edit]");
  if (edit) return loadSareeIntoForm(edit.dataset.invEdit);

  const del = e.target.closest("[data-inv-del]");
  if (del) {
    const target = state.sarees.find((item) => item.id === del.dataset.invDel);
    if (!target) return;
    if (confirm(`Delete "${target.name}" from Padmaja Saree Mandir?`)) {
      state.sarees = state.sarees.filter((item) => item.id !== target.id);
      state.cart = state.cart.filter((item) => item.id !== target.id);
      state.wishlist = state.wishlist.filter((id) => id !== target.id);
      if (state.aiDraft.sareeId === target.id) {
        state.aiDraft.sareeId = "";
        state.aiDraft.sourceImage = "";
        resetAiApprovalGate();
      }
      saveToStorage(CONFIG.storageKeys.cart, state.cart);
      saveToStorage(CONFIG.storageKeys.wishlist, state.wishlist);
      persistAndSyncAll();
      populateAiSareeDropdown();
      showToast("Saree listing deleted");
    }
  }
});

function adjustSellerStock(sareeId, delta) {
  const s = state.sarees.find((item) => item.id === sareeId);
  if (!s) return;
  s.stock = Math.max(0, s.stock + delta);
  s.status = deriveStatus(s.stock, s.status === "Draft" ? "Draft" : "In Stock");
  persistAndSyncAll();
}

function persistAndSyncAll() {
  saveToStorage(CONFIG.storageKeys.sarees, state.sarees);
  renderSellerDashboard();
  renderStorefront();
  updateCounters();
}

// ==========================================================================
// IMAGE COMPRESSION HELPER (KEEPS PHONE CAMERA UPLOADS FAST & LIGHT)
// ==========================================================================
function compressUploadedImage(file, maxWidth = 760) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Drag & Drop + Phone Camera Upload inside Add/Edit Form
const photoDropzone = document.getElementById("photoDropzone");
const photoFileInput = document.getElementById("photoFileInput");
const uploadPreviewBox = document.getElementById("uploadPreviewBox");
const uploadPreviewImg = document.getElementById("uploadPreviewImg");

photoDropzone.addEventListener("click", (e) => {
  if (!e.target.closest("#clearUploadedPhotoBtn")) photoFileInput.click();
});
photoDropzone.addEventListener("keydown", (e) => {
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
  uploadPreviewImg.removeAttribute("src");
  uploadPreviewBox.hidden = true;
});

// Add / Edit Saree Form Submission
function resetSareeForm() {
  document.getElementById("sareeForm").reset();
  document.getElementById("editSareeId").value = "";
  document.getElementById("formHeading").textContent = "Add New Hand-Picked Saree";
  document.getElementById("saveSareeBtn").textContent = "Save & Publish to Storefront";
  document.getElementById("cancelEditBtn").hidden = true;
  state.pendingUploadDataUrl = "";
  photoFileInput.value = "";
  uploadPreviewImg.removeAttribute("src");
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
  document.getElementById("sareeStock").value = s.stock;
  document.getElementById("sareeStatus").value = s.status;
  document.getElementById("sareeDesc").value = s.description;
  document.getElementById("sareeCare").value = s.care;

  state.pendingUploadDataUrl = s.mainPhoto || "";
  if (state.pendingUploadDataUrl) {
    uploadPreviewImg.src = state.pendingUploadDataUrl;
    uploadPreviewBox.hidden = false;
  } else {
    uploadPreviewImg.removeAttribute("src");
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
  const stock = Math.max(0, parseInt(document.getElementById("sareeStock").value, 10) || 0);
  const priceInr = Math.max(1000, parseInt(document.getElementById("sareePrice").value, 10) || 1000);
  const requestedStatus = document.getElementById("sareeStatus").value;
  const finalStatus = deriveStatus(stock, requestedStatus);

  const payload = {
    name: document.getElementById("sareeName").value.trim(),
    sku: document.getElementById("sareeSku").value.trim(),
    weave: document.getElementById("sareeWeave").value,
    region: document.getElementById("sareeRegion").value.trim(),
    occasion: document.getElementById("sareeOccasion").value,
    priceInr,
    stock,
    status: finalStatus,
    description: document.getElementById("sareeDesc").value.trim(),
    care: document.getElementById("sareeCare").value.trim(),
    mainPhoto: state.pendingUploadDataUrl,
  };

  if (editId) {
    const existing = state.sarees.find((s) => s.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast(`Updated "${payload.name}" live!`);
  } else {
    state.sarees.unshift({
      id: `PSM-${Date.now()}`,
      modelPhoto: "",
      modelPoseLabel: "Studio Editorial",
      createdAt: Date.now(),
      ...payload,
    });
    showToast(`Added "${payload.name}" to storefront!`);
  }

  persistAndSyncAll();
  populateAiSareeDropdown();
  resetSareeForm();
  switchStudioTab("inventory");
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  if (!confirm("Restore original demo catalog and clear local test edits?")) return;
  state.sarees = deepClone(INITIAL_SAREES);
  state.cart = [];
  state.wishlist = [];
  state.cardViews = {};
  state.aiDraft.sareeId = "";
  state.aiDraft.sourceImage = "";
  resetAiApprovalGate();
  saveToStorage(CONFIG.storageKeys.sarees, state.sarees);
  saveToStorage(CONFIG.storageKeys.cart, state.cart);
  saveToStorage(CONFIG.storageKeys.wishlist, state.wishlist);
  persistAndSyncAll();
  populateAiSareeDropdown();
  showToast("Demo catalog restored");
});

// ==========================================================================
// AI MODEL POSE STUDIO (SAFE SERVERLESS ARCHITECTURE HOOK + HUMAN APPROVAL)
// ==========================================================================
const aiSareeSelect = document.getElementById("aiSareeSelect");
const aiBeforePreview = document.getElementById("aiBeforePreview");
const aiAfterPreview = document.getElementById("aiAfterPreview");
const aiStatusBanner = document.getElementById("aiStatusBanner");
const aiVerifyCheck = document.getElementById("aiVerifyCheck");
const approveMainBtn = document.getElementById("approveMainBtn");
const approveModelBtn = document.getElementById("approveModelBtn");

function populateAiSareeDropdown() {
  if (state.sarees.length === 0) {
    aiSareeSelect.innerHTML = `<option value="">No sarees available</option>`;
    aiBeforePreview.innerHTML = `<div class="empty-stage">Add a saree listing first.</div>`;
    document.getElementById("generateAiBtn").disabled = true;
    return;
  }
  document.getElementById("generateAiBtn").disabled = false;
  aiSareeSelect.innerHTML = state.sarees
    .map((s) => `<option value="${escapeHTML(s.id)}">${escapeHTML(s.name)} (${escapeHTML(s.sku)})</option>`)
    .join("");
  const exists = state.sarees.some((s) => s.id === state.aiDraft.sareeId);
  state.aiDraft.sareeId = exists ? state.aiDraft.sareeId : state.sarees[0].id;
  aiSareeSelect.value = state.aiDraft.sareeId;
  renderAiOriginalSlot();
}

function renderAiOriginalSlot() {
  const s = state.sarees.find((item) => item.id === aiSareeSelect.value);
  if (!s) return;
  state.aiDraft.sareeId = s.id;
  const imgSrc = safeImageSrc(state.aiDraft.sourceImage || s.mainPhoto);

  aiBeforePreview.innerHTML = imgSrc
    ? `<img src="${imgSrc}" alt="Original saree photo" />`
    : buildSareeVisualHTML(s, "flat");
}

aiSareeSelect.addEventListener("change", () => {
  state.aiDraft.sourceImage = "";
  resetAiApprovalGate();
  renderAiOriginalSlot();
});

document.getElementById("aiUploadInput").addEventListener("change", async (e) => {
  if (!e.target.files[0]) return;
  try {
    state.aiDraft.sourceImage = await compressUploadedImage(e.target.files[0]);
    resetAiApprovalGate();
    renderAiOriginalSlot();
    showToast("Fresh saree photo loaded into AI Studio");
  } catch {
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
  state.aiDraft.generatedImage = "";
  aiVerifyCheck.checked = false;
  aiVerifyCheck.disabled = true;
  approveMainBtn.disabled = true;
  approveModelBtn.disabled = true;
  aiAfterPreview.innerHTML = `<div class="empty-stage">Waiting for preview generation...</div>`;
}

/*
 * SECURE AI MODEL POSE HOOK: generateAIModelImage()
 * --------------------------------------------------------------------------
 * IMPORTANT: NEVER put OpenAI, Gemini, Replicate, or Virtual Try-On API keys
 * inside browser JavaScript (anyone can view-source and steal them).
 *
 * In Production, replace the simulated canvas preview below with a fetch()
 * call to YOUR secure serverless endpoint (e.g., Netlify / Vercel Function):
 *
 *   const response = await fetch("/api/generate-model-pose", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ imageBase64, poseStyle, sareeWeave })
 *   });
 *   const { generatedImageUrl } = await response.json();
 *   return generatedImageUrl;
 */
async function generateAIModelImage({ sourceImage, saree, poseStyle }) {
  await new Promise((resolve) => setTimeout(resolve, 1600));

  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF6F0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let drewSource = false;
  if (sourceImage) {
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 36, 36, 648, 468);
        ctx.strokeStyle = "#A67C1E";
        ctx.lineWidth = 4;
        ctx.strokeRect(36, 36, 648, 468);
        drewSource = true;
        resolve();
      };
      img.onerror = resolve;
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

  return canvas.toDataURL("image/jpeg", 0.85);
}

document.getElementById("generateAiBtn").addEventListener("click", async () => {
  const saree = state.sarees.find((s) => s.id === state.aiDraft.sareeId);
  if (!saree) return;

  resetAiApprovalGate();
  const btn = document.getElementById("generateAiBtn");
  btn.disabled = true;
  aiStatusBanner.innerHTML = `Generating <strong>${escapeHTML(state.aiDraft.pose)}</strong> preview via serverless workflow...`;
  aiAfterPreview.innerHTML = `<div class="ai-loading-shimmer">&#10022; Draping silk &amp; preserving zari...</div>`;

  try {
    const previewUrl = await generateAIModelImage({
      sourceImage: state.aiDraft.sourceImage || saree.mainPhoto,
      saree,
      poseStyle: state.aiDraft.pose,
    });
    state.aiDraft.generatedImage = previewUrl;
    aiAfterPreview.innerHTML = `<img src="${previewUrl}" alt="AI Model Pose Preview" />`;
    aiStatusBanner.innerHTML = `Preview ready! Compare <strong>Original</strong> vs <strong>AI Preview</strong>, then check the Human Quality Box below to approve.`;
    aiVerifyCheck.disabled = false;
  } catch {
    aiStatusBanner.textContent = "Could not generate preview. Please try another photo.";
    aiAfterPreview.innerHTML = `<div class="empty-stage">Preview generation failed.</div>`;
  } finally {
    btn.disabled = false;
  }
});

aiVerifyCheck.addEventListener("change", () => {
  const approved = aiVerifyCheck.checked && Boolean(state.aiDraft.generatedImage);
  approveMainBtn.disabled = !approved;
  approveModelBtn.disabled = !approved;
});

function applyApprovedAiImage(asMainPhoto) {
  const saree = state.sarees.find((s) => s.id === state.aiDraft.sareeId);
  if (!saree || !state.aiDraft.generatedImage) return;

  if (asMainPhoto) {
    saree.mainPhoto = state.aiDraft.generatedImage;
    state.aiDraft.sourceImage = "";
    renderAiOriginalSlot();
  } else {
    saree.modelPhoto = state.aiDraft.generatedImage;
    saree.modelPoseLabel = state.aiDraft.pose;
    state.cardViews[saree.id] = "model";
  }

  persistAndSyncAll();
  showToast(
    asMainPhoto
      ? `Approved! Updated Main Photo for "${saree.name}"`
      : `Approved! Saved as Model Pose View for "${saree.name}"`
  );
}

approveMainBtn.addEventListener("click", () => applyApprovedAiImage(true));
approveModelBtn.addEventListener("click", () => applyApprovedAiImage(false));

// ==========================================================================
// KEYBOARD ACCESSIBILITY & INITIAL BOOT
// ==========================================================================
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!qvModal.hidden) closeQuickView();
    if (cartDrawer.classList.contains("open")) closeDrawer();
  }
});

document.getElementById("currentYear").textContent = new Date().getFullYear();
updateCurrencyUI();
updateCounters();
renderStorefront();
initSilkReveal();
