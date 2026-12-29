/* ==========================================================================
   PADMAJA SAREE MANDIR — BUSINESS DATA LAYER & LEDGER ENGINE (PHASE 1 DEMO)
   Centralized repository pattern: swap storage calls for Supabase in Phase 2.
   All demo customer names, phones, bills, and balances are 100% synthetic.
   ========================================================================== */
(function (global) {
  "use strict";

  const KEYS = {
    settings: "psm_settings_v1",
    suppliers: "psm_suppliers_v1",
    customers: "psm_customers_v1",
    ledger: "psm_ledger_v1",
    orders: "psm_orders_v1",
    payments: "psm_payments_v1",
    requirements: "psm_requirements_v1",
    stockLogs: "psm_stock_logs_v1",
    alerts: "psm_alerts_v1",
    approvals: "psm_approvals_v1",
    weaverLedger: "psm_weaver_ledger_v1",
  };

  function isoDaysOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function isoTimestampDaysOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  const DEFAULT_SETTINGS = {
    storeName: "Padmaja Saree Mandir",
    tagline: "30 Years of Hand-Picked Indian Silk Heritage (Estd. 1996)",
    whatsappNumber: "919876543210",
    displayPhone: "+91 98765 43210",
    upiId: "padmajasarees@upi",
    upiPayeeName: "Padmaja Saree Mandir",
    bankDetails: "HDFC Bank • A/C: DEMO-XXXX-1996 • IFSC: HDFC0000001 (Replace before go-live)",
    studioAddress: "Home Studio, Jubilee Hills, Hyderabad, Telangana (Demo Address)",
    city: "Hyderabad",
    paymentLinkUrl: "https://razorpay.me/@padmajasareemandir",
    gstEnabled: false,
    gstin: "",
    defaultHsn: "5007",
    gstRatePct: 5,
    highContrastQrPrint: true,
    lastBackupAt: "",
    deliveryOptions: {
      pickup: { label: "Home Studio Pickup", feeInr: 0, freeAboveInr: 0, eta: "Same day by appointment" },
      local: { label: "Local Express Hand Delivery", feeInr: 250, freeAboveInr: 20000, eta: "Same / next day within city" },
      india: { label: "Pan-India Insured Courier (Blue Dart)", feeInr: 350, freeAboveInr: 25000, eta: "3–5 business days" },
      international: { label: "International Insured DHL / FedEx", feeInr: 2800, freeAboveInr: 120000, eta: "5–8 business days (+ local duties if applicable)" },
    },
    addons: {
      fallPico: { label: "Fall & Pico Finishing", priceInr: 350 },
      blouseStitch: { label: "Custom Blouse Stitching", priceInr: 1800 },
      giftBox: { label: "Heirloom Bridal Gift Box", priceInr: 450 },
    },
  };

  const DEFAULT_SUPPLIERS = [
    { id: "SUP-KAN", name: "Kanchipuram Master Weavers Co-op (Demo)", cluster: "Kanchipuram, TN", phone: "9000000001" },
    { id: "SUP-BAN", name: "Varanasi Heritage Looms (Demo)", cluster: "Varanasi, UP", phone: "9000000002" },
    { id: "SUP-TEL", name: "Telangana Ikat & Gadwal Guild (Demo)", cluster: "Pochampally / Gadwal, TS", phone: "9000000003" },
    { id: "SUP-MP", name: "Chanderi & Organza Artisans (Demo)", cluster: "Chanderi / Jaipur", phone: "9000000004" },
  ];

  function createDemoSeed() {
    const customers = [
      {
        id: "CUST-101",
        name: "Smt. Kavitha Nair (Demo)",
        phone: "9000011001",
        email: "kavitha.demo@example.com",
        cityCountry: "Hyderabad, India",
        customerSince: 2004,
        creditLimitInr: 100000,
        notes: "Prefers bridal crimson Kanchipuram & Gadwal; pays monthly via UPI/cash.",
        lastRemindedAt: "",
      },
      {
        id: "CUST-102",
        name: "Ananya Reddy (Demo)",
        phone: "9000011002",
        email: "ananya.demo@example.com",
        cityCountry: "San Jose, USA",
        customerSince: 2019,
        creditLimitInr: 150000,
        notes: "Daughter of longtime patron; prefers evening NRI video drapes & DHL shipping.",
        lastRemindedAt: "",
      },
      {
        id: "CUST-103",
        name: "Smt. Lakshmi Subramanian (Demo)",
        phone: "9000011003",
        email: "lakshmi.demo@example.com",
        cityCountry: "Chennai, India",
        customerSince: 2009,
        creditLimitInr: 80000,
        notes: "Regular festive shopper; buys matching silk sets for family weddings.",
        lastRemindedAt: "",
      },
      {
        id: "CUST-104",
        name: "Meenakshi Rao (Demo)",
        phone: "9000011004",
        email: "meenakshi.demo@example.com",
        cityCountry: "Hyderabad, India",
        customerSince: 2012,
        creditLimitInr: 60000,
        notes: "Prefers Chanderi & Organza pastel/ivory pieces; settles promptly.",
        lastRemindedAt: "",
      },
    ];

    const orders = [
      {
        id: "ORD-2601",
        billNo: "PSM-B-2026-001",
        customerId: "CUST-101",
        customerName: "Smt. Kavitha Nair (Demo)",
        customerPhone: "9000011001",
        customerEmail: "kavitha.demo@example.com",
        address: "Banjara Hills, Hyderabad (Demo)",
        channel: "OFFLINE_WALKIN",
        status: "DELIVERED",
        deliveryMethod: "pickup",
        deliveryFeeInr: 0,
        addons: ["fallPico"],
        addonsFeeInr: 350,
        discountInr: 0,
        gstAmountInr: 0,
        subtotalInr: 46000,
        totalInr: 46350,
        paidInr: 25000,
        paymentMode: "UPI",
        dueDate: isoDaysOffset(-42),
        trackingCode: "Studio Pickup",
        utRef: "DEMO412398001",
        items: [{ sareeId: "PSM-BAN-002", sku: "PSM-BAN-002", name: "Varanasi Heritage Katan Banarasi Brocade", weave: "Banarasi", qty: 1, rateInr: 46000 }],
        notes: "Part payment received by UPI; remaining ₹21,350 promised after family function.",
        createdAt: isoTimestampDaysOffset(-58),
      },
      {
        id: "ORD-2602",
        billNo: "PSM-B-2026-002",
        customerId: "CUST-103",
        customerName: "Smt. Lakshmi Subramanian (Demo)",
        customerPhone: "9000011003",
        customerEmail: "lakshmi.demo@example.com",
        address: "Adyar, Chennai (Demo)",
        channel: "WHATSAPP",
        status: "SHIPPED",
        deliveryMethod: "india",
        deliveryFeeInr: 0,
        addons: ["fallPico", "giftBox"],
        addonsFeeInr: 800,
        discountInr: 500,
        gstAmountInr: 0,
        subtotalInr: 29500,
        totalInr: 29800,
        paidInr: 15000,
        paymentMode: "Bank",
        dueDate: isoDaysOffset(2),
        trackingCode: "BLUEDART-DEMO-8842",
        utRef: "",
        items: [{ sareeId: "PSM-POC-003", sku: "PSM-POC-003", name: "Pochampally Crimson & Gold Double Ikat Silk", weave: "Pochampally", qty: 1, rateInr: 29500 }],
        notes: "Sent via insured Blue Dart; balance due in 2 days.",
        createdAt: isoTimestampDaysOffset(-8),
      },
      {
        id: "ORD-2603",
        billNo: "PSM-B-2026-003",
        customerId: "CUST-102",
        customerName: "Ananya Reddy (Demo)",
        customerPhone: "9000011002",
        customerEmail: "ananya.demo@example.com",
        address: "San Jose, CA, USA (Demo)",
        channel: "ONLINE",
        status: "DELIVERED",
        deliveryMethod: "international",
        deliveryFeeInr: 2800,
        addons: ["blouseStitch", "giftBox"],
        addonsFeeInr: 2250,
        discountInr: 0,
        gstAmountInr: 0,
        subtotalInr: 38500,
        totalInr: 43550,
        paidInr: 43550,
        paymentMode: "Card",
        dueDate: isoDaysOffset(-18),
        trackingCode: "DHL-DEMO-77102",
        utRef: "STR-DEMO-901",
        items: [{ sareeId: "PSM-KAN-001", sku: "PSM-KAN-001", name: "Royal Crimson & Pure Zari Kanchipuram Silk", weave: "Kanchipuram", qty: 1, rateInr: 38500 }],
        notes: "Paid in full; international bridal packaging.",
        createdAt: isoTimestampDaysOffset(-24),
      },
      {
        id: "ORD-2604",
        billNo: "PSM-B-2026-004",
        customerId: "CUST-104",
        customerName: "Meenakshi Rao (Demo)",
        customerPhone: "9000011004",
        customerEmail: "meenakshi.demo@example.com",
        address: "Jubilee Hills, Hyderabad (Demo)",
        channel: "ONLINE",
        status: "PENDING_VERIFY",
        deliveryMethod: "local",
        deliveryFeeInr: 250,
        addons: [],
        addonsFeeInr: 0,
        discountInr: 0,
        gstAmountInr: 0,
        subtotalInr: 18900,
        totalInr: 19150,
        paidInr: 0,
        paymentMode: "UPI",
        dueDate: isoDaysOffset(5),
        trackingCode: "",
        utRef: "436499812045",
        items: [{ sareeId: "PSM-CHA-005", sku: "PSM-CHA-005", name: "Chanderi Tissue & Zari Buti Heirloom Saree", weave: "Chanderi", qty: 1, rateInr: 18900 }],
        notes: "Customer submitted UPI UTR 436499812045 — please verify in bank/UPI app.",
        createdAt: isoTimestampDaysOffset(-1),
      },
    ];

    const ledger = [
      {
        id: "LED-001",
        customerId: "CUST-101",
        date: isoDaysOffset(-95),
        type: "OPENING_BALANCE",
        direction: "DEBIT",
        amountInr: 12000,
        refId: "NOTEBOOK-2025",
        mode: "Credit",
        dueDate: isoDaysOffset(-65),
        memo: "Carried forward from paper khata book (2025 festive balance)",
      },
      {
        id: "LED-002",
        customerId: "CUST-101",
        date: isoDaysOffset(-58),
        type: "BILL",
        direction: "DEBIT",
        amountInr: 46350,
        refId: "PSM-B-2026-001",
        mode: "Credit",
        dueDate: isoDaysOffset(-42),
        memo: "Bill PSM-B-2026-001 • Banarasi Brocade + Fall & Pico",
      },
      {
        id: "LED-003",
        customerId: "CUST-101",
        date: isoDaysOffset(-58),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: 25000,
        refId: "DEMO412398001",
        mode: "UPI",
        dueDate: "",
        memo: "Advance UPI against PSM-B-2026-001",
      },
      {
        id: "LED-004",
        customerId: "CUST-101",
        date: isoDaysOffset(-30),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: 12000,
        refId: "CASH-REC-19",
        mode: "Cash",
        dueDate: "",
        memo: "Cleared 2025 paper khata opening balance in cash",
      },
      {
        id: "LED-005",
        customerId: "CUST-103",
        date: isoDaysOffset(-8),
        type: "BILL",
        direction: "DEBIT",
        amountInr: 29800,
        refId: "PSM-B-2026-002",
        mode: "Credit",
        dueDate: isoDaysOffset(2),
        memo: "Bill PSM-B-2026-002 • Pochampally Double Ikat + Gift Box",
      },
      {
        id: "LED-006",
        customerId: "CUST-103",
        date: isoDaysOffset(-8),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: 15000,
        refId: "NEFT-DEMO-55",
        mode: "Bank",
        dueDate: "",
        memo: "Part NEFT payment against PSM-B-2026-002",
      },
      {
        id: "LED-007",
        customerId: "CUST-102",
        date: isoDaysOffset(-24),
        type: "BILL",
        direction: "DEBIT",
        amountInr: 43550,
        refId: "PSM-B-2026-003",
        mode: "Card",
        dueDate: isoDaysOffset(-18),
        memo: "Bill PSM-B-2026-003 • Kanchipuram Bridal + Stitching + DHL",
      },
      {
        id: "LED-008",
        customerId: "CUST-102",
        date: isoDaysOffset(-24),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: 43550,
        refId: "STR-DEMO-901",
        mode: "Card",
        dueDate: "",
        memo: "Paid in full online",
      },
      {
        id: "LED-009",
        customerId: "CUST-104",
        date: isoDaysOffset(-1),
        type: "BILL",
        direction: "DEBIT",
        amountInr: 19150,
        refId: "PSM-B-2026-004",
        mode: "UPI",
        dueDate: isoDaysOffset(5),
        memo: "Bill PSM-B-2026-004 • Chanderi Tissue + Local Delivery (awaiting UPI verify)",
      },
    ];

    const payments = [
      {
        id: "PAY-001",
        orderId: "ORD-2604",
        customerId: "CUST-104",
        customerName: "Meenakshi Rao (Demo)",
        amountInr: 19150,
        mode: "UPI",
        utRef: "436499812045",
        status: "PENDING_VERIFICATION",
        memo: "Submitted via Checkout Dynamic UPI QR",
        createdAt: isoTimestampDaysOffset(-1),
      },
      {
        id: "PAY-002",
        orderId: "ORD-2601",
        customerId: "CUST-101",
        customerName: "Smt. Kavitha Nair (Demo)",
        amountInr: 25000,
        mode: "UPI",
        utRef: "DEMO412398001",
        status: "VERIFIED",
        memo: "Advance against PSM-B-2026-001",
        createdAt: isoTimestampDaysOffset(-58),
      },
      {
        id: "PAY-003",
        orderId: "ORD-2602",
        customerId: "CUST-103",
        customerName: "Smt. Lakshmi Subramanian (Demo)",
        amountInr: 15000,
        mode: "Bank",
        utRef: "NEFT-DEMO-55",
        status: "VERIFIED",
        memo: "Part bank transfer",
        createdAt: isoTimestampDaysOffset(-8),
      },
      {
        id: "PAY-004",
        orderId: "ORD-2603",
        customerId: "CUST-102",
        customerName: "Ananya Reddy (Demo)",
        amountInr: 43550,
        mode: "Card",
        utRef: "STR-DEMO-901",
        status: "VERIFIED",
        memo: "Full online settlement",
        createdAt: isoTimestampDaysOffset(-24),
      },
    ];

    const requirements = [
      {
        id: "REQ-001",
        customerId: "CUST-102",
        name: "Priya Menon (Demo)",
        phone: "9000011099",
        occasion: "Bridal Muhurtham",
        weavePref: "Kanchipuram",
        colorPref: "Deep Crimson with Antique Gold Temple Border",
        budgetMaxInr: 55000,
        eventDate: isoDaysOffset(40),
        cityCountry: "Bengaluru, India",
        status: "MATCHING",
        notes: "Needs pure three-ply korvai silk; open to video drape next weekend.",
        createdAt: isoTimestampDaysOffset(-3),
      },
      {
        id: "REQ-002",
        customerId: "",
        name: "Divya Kulkarni (Demo)",
        phone: "9000011088",
        occasion: "Sister's Reception",
        weavePref: "Organza",
        colorPref: "Warm Ivory with Gold Zardozi Scallops",
        budgetMaxInr: 30000,
        eventDate: isoDaysOffset(22),
        cityCountry: "Pune, India",
        status: "NEW",
        notes: "Saw sold-out PSM-ORG-006; wants similar weave plus custom blouse stitching.",
        createdAt: isoTimestampDaysOffset(-1),
      },
    ];

    const stockLogs = [
      { id: "STK-001", sareeId: "PSM-KAN-001", sku: "PSM-KAN-001", delta: -1, reason: "Order PSM-B-2026-003 (Ananya Reddy)", createdAt: isoTimestampDaysOffset(-24) },
      { id: "STK-002", sareeId: "PSM-BAN-002", sku: "PSM-BAN-002", delta: -1, reason: "Offline Bill PSM-B-2026-001 (Kavitha Nair)", createdAt: isoTimestampDaysOffset(-58) },
      { id: "STK-003", sareeId: "PSM-POC-003", sku: "PSM-POC-003", delta: -1, reason: "WhatsApp Order PSM-B-2026-002 (Lakshmi Subramanian)", createdAt: isoTimestampDaysOffset(-8) },
    ];

    const alerts = [
      {
        id: "ALT-001",
        kind: "PAYMENT_VERIFY",
        title: "UPI Payment Awaiting Verification",
        body: "Meenakshi Rao (Demo) submitted UTR 436499812045 for ₹19,150 (PSM-B-2026-004).",
        tab: "orders",
        read: false,
        createdAt: isoTimestampDaysOffset(-1),
      },
      {
        id: "ALT-002",
        kind: "DUE_OVERDUE",
        title: "Overdue Ledger Balance (42 Days)",
        body: "Smt. Kavitha Nair (Demo) has ₹21,350 pending since Bill PSM-B-2026-001.",
        tab: "dues",
        read: false,
        createdAt: isoTimestampDaysOffset(-1),
      },
      {
        id: "ALT-003",
        kind: "REQUIREMENT",
        title: "New Custom Sourcing Request",
        body: "Divya Kulkarni (Demo) requested an Organza saree under ₹30,000.",
        tab: "requirements",
        read: false,
        createdAt: isoTimestampDaysOffset(-1),
      },
    ];

    const approvals = [
      {
        id: "APP-001",
        sareeId: "PSM-GAD-004",
        sku: "PSM-GAD-004",
        sareeName: "Traditional Gadwal Silk with Kuttu Zari Pallu",
        customerId: "CUST-101",
        customerName: "Smt. Kavitha Nair (Demo)",
        customerPhone: "9000011001",
        givenDate: isoDaysOffset(-2),
        returnDueDate: isoDaysOffset(1),
        status: "HELD",
        notes: "Taken home briefly to show daughter — do not double-sell.",
      },
    ];

    const weaverLedger = [
      { id: "WL-001", supplierId: "SUP-KAN", date: isoDaysOffset(-40), type: "PURCHASE", direction: "DEBIT", amountInr: 68000, refId: "KAN-INV-14", mode: "Credit", memo: "2 Kanchipuram bridal silk sarees (Demo)" },
      { id: "WL-002", supplierId: "SUP-KAN", date: isoDaysOffset(-25), type: "PAYMENT", direction: "CREDIT", amountInr: 45000, refId: "IMPS-8812", mode: "Bank", memo: "Part settlement via IMPS" },
      { id: "WL-003", supplierId: "SUP-BAN", date: isoDaysOffset(-20), type: "PURCHASE", direction: "DEBIT", amountInr: 55000, refId: "BAN-LOT-09", mode: "Credit", memo: "2 Banarasi katan brocades (Demo)" },
      { id: "WL-004", supplierId: "SUP-BAN", date: isoDaysOffset(-10), type: "PAYMENT", direction: "CREDIT", amountInr: 55000, refId: "NEFT-4012", mode: "Bank", memo: "Settled in full" },
    ];

    return { customers, orders, ledger, payments, requirements, stockLogs, alerts, approvals, weaverLedger };
  }

  function safeLoad(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return structuredClone(fallback);
      if (typeof fallback === "object" && !Array.isArray(fallback) && (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))) {
        return structuredClone(fallback);
      }
      return parsed;
    } catch {
      return structuredClone(fallback);
    }
  }

  function safeSave(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function mergeSettings(saved) {
    const base = structuredClone(DEFAULT_SETTINGS);
    if (!saved || typeof saved !== "object") return base;
    return {
      ...base,
      ...saved,
      deliveryOptions: {
        pickup: { ...base.deliveryOptions.pickup, ...(saved.deliveryOptions?.pickup || {}) },
        local: { ...base.deliveryOptions.local, ...(saved.deliveryOptions?.local || {}) },
        india: { ...base.deliveryOptions.india, ...(saved.deliveryOptions?.india || {}) },
        international: { ...base.deliveryOptions.international, ...(saved.deliveryOptions?.international || {}) },
      },
      addons: {
        fallPico: { ...base.addons.fallPico, ...(saved.addons?.fallPico || {}) },
        blouseStitch: { ...base.addons.blouseStitch, ...(saved.addons?.blouseStitch || {}) },
        giftBox: { ...base.addons.giftBox, ...(saved.addons?.giftBox || {}) },
      },
    };
  }

  function initData() {
    const seed = createDemoSeed();
    const hasExisting = Boolean(global.localStorage.getItem(KEYS.customers));
    const data = {
      settings: mergeSettings(safeLoad(KEYS.settings, DEFAULT_SETTINGS)),
      suppliers: safeLoad(KEYS.suppliers, DEFAULT_SUPPLIERS),
      customers: hasExisting ? safeLoad(KEYS.customers, []) : seed.customers,
      ledger: hasExisting ? safeLoad(KEYS.ledger, []) : seed.ledger,
      orders: hasExisting ? safeLoad(KEYS.orders, []) : seed.orders,
      payments: hasExisting ? safeLoad(KEYS.payments, []) : seed.payments,
      requirements: hasExisting ? safeLoad(KEYS.requirements, []) : seed.requirements,
      stockLogs: hasExisting ? safeLoad(KEYS.stockLogs, []) : seed.stockLogs,
      alerts: hasExisting ? safeLoad(KEYS.alerts, []) : seed.alerts,
      approvals: global.localStorage.getItem(KEYS.approvals) ? safeLoad(KEYS.approvals, []) : seed.approvals,
      weaverLedger: global.localStorage.getItem(KEYS.weaverLedger) ? safeLoad(KEYS.weaverLedger, []) : seed.weaverLedger,
    };
    if (!hasExisting) persistAll(data);
    return data;
  }

  function persistAll(d) {
    safeSave(KEYS.settings, d.settings);
    safeSave(KEYS.suppliers, d.suppliers);
    safeSave(KEYS.customers, d.customers);
    safeSave(KEYS.ledger, d.ledger);
    safeSave(KEYS.orders, d.orders);
    safeSave(KEYS.payments, d.payments);
    safeSave(KEYS.requirements, d.requirements);
    safeSave(KEYS.stockLogs, d.stockLogs);
    safeSave(KEYS.alerts, d.alerts);
    safeSave(KEYS.approvals, d.approvals);
    safeSave(KEYS.weaverLedger, d.weaverLedger);
  }

  const db = initData();

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function daysBetween(dateStr, refDateStr = todayStr()) {
    if (!dateStr) return 0;
    const a = new Date(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
    const b = new Date(`${String(refDateStr).slice(0, 10)}T00:00:00Z`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
    return Math.round((b - a) / 86400000);
  }

  function computeDeliveryFee(method, subtotalInr, settings = db.settings) {
    const opt = settings.deliveryOptions[method] || settings.deliveryOptions.india;
    if (!opt) return 0;
    if (opt.freeAboveInr > 0 && subtotalInr >= opt.freeAboveInr) return 0;
    return Math.max(0, Math.round(Number(opt.feeInr) || 0));
  }

  function computeAddonsFee(selectedAddonKeys = [], settings = db.settings) {
    return selectedAddonKeys.reduce((sum, key) => {
      const addon = settings.addons[key];
      return sum + (addon ? Math.max(0, Math.round(Number(addon.priceInr) || 0)) : 0);
    }, 0);
  }

  function computeOrderTotals({ subtotalInr, deliveryMethod = "india", addons = [], discountInr = 0, settings = db.settings }) {
    const sub = Math.max(0, Math.round(Number(subtotalInr) || 0));
    const disc = Math.max(0, Math.min(sub, Math.round(Number(discountInr) || 0)));
    const deliveryFeeInr = computeDeliveryFee(deliveryMethod, sub - disc, settings);
    const addonsFeeInr = computeAddonsFee(addons, settings);
    const preTax = Math.max(0, sub - disc + deliveryFeeInr + addonsFeeInr);
    const gstAmountInr = settings.gstEnabled
      ? Math.round((preTax * (Number(settings.gstRatePct) || 5)) / 100)
      : 0;
    return {
      subtotalInr: sub,
      discountInr: disc,
      deliveryFeeInr,
      addonsFeeInr,
      gstAmountInr,
      totalInr: preTax + gstAmountInr,
    };
  }

  function getCustomerBalance(customerId, asOfDate = todayStr()) {
    const entries = db.ledger
      .filter((e) => e.customerId === customerId)
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));

    let totalBilled = 0;
    let totalPaid = 0;
    const debits = [];
    let running = 0;

    const rows = entries.map((entry) => {
      const amt = Math.max(0, Math.round(Number(entry.amountInr) || 0));
      if (entry.direction === "DEBIT") {
        totalBilled += amt;
        running += amt;
        debits.push({ ...entry, amountInr: amt });
      } else {
        totalPaid += amt;
        running -= amt;
      }
      return { ...entry, amountInr: amt, runningBalanceInr: running };
    });

    const pendingDue = Math.max(0, totalBilled - totalPaid);
    // FIFO oldest unpaid debit allocation for accurate aging bucket
    let remainingCredits = totalPaid;
    let oldestUnpaidDueDate = "";
    let oldestUnpaidRef = "";
    const unpaidBills = [];

    for (const d of debits) {
      if (remainingCredits >= d.amountInr) {
        remainingCredits -= d.amountInr;
      } else {
        const unpaidAmt = d.amountInr - remainingCredits;
        remainingCredits = 0;
        const due = d.dueDate || d.date;
        if (!oldestUnpaidDueDate || due < oldestUnpaidDueDate) {
          oldestUnpaidDueDate = due;
          oldestUnpaidRef = d.refId || d.memo;
        }
        unpaidBills.push({ refId: d.refId, dueDate: due, unpaidInr: unpaidAmt });
      }
    }

    const overdueDays = pendingDue > 0 && oldestUnpaidDueDate ? daysBetween(oldestUnpaidDueDate, asOfDate) : 0;
    let agingBucket = "Settled";
    if (pendingDue > 0) {
      if (overdueDays > 60) agingBucket = "60+ Days Overdue";
      else if (overdueDays > 30) agingBucket = "31–60 Days Overdue";
      else if (overdueDays > 0) agingBucket = "1–30 Days Overdue";
      else if (overdueDays >= -3) agingBucket = "Due Soon";
      else agingBucket = "Current";
    }

    return {
      totalBilled,
      totalPaid,
      pendingDue,
      advanceCredit: totalPaid > totalBilled ? totalPaid - totalBilled : 0,
      oldestUnpaidDueDate,
      oldestUnpaidRef,
      overdueDays,
      agingBucket,
      unpaidBills,
      rows,
    };
  }

  function getPendingDuesList(asOfDate = todayStr()) {
    const severityOrder = {
      "60+ Days Overdue": 0,
      "31–60 Days Overdue": 1,
      "1–30 Days Overdue": 2,
      "Due Soon": 3,
      "Current": 4,
    };
    return db.customers
      .map((customer) => ({ customer, balance: getCustomerBalance(customer.id, asOfDate) }))
      .filter((item) => item.balance.pendingDue > 0)
      .sort(
        (a, b) =>
          (severityOrder[a.balance.agingBucket] ?? 9) - (severityOrder[b.balance.agingBucket] ?? 9) ||
          b.balance.overdueDays - a.balance.overdueDays ||
          b.balance.pendingDue - a.balance.pendingDue
      );
  }

  function getAgingSummary(asOfDate = todayStr()) {
    const buckets = {
      Current: 0,
      "Due Soon": 0,
      "1–30 Days Overdue": 0,
      "31–60 Days Overdue": 0,
      "60+ Days Overdue": 0,
    };
    getPendingDuesList(asOfDate).forEach(({ balance }) => {
      buckets[balance.agingBucket] = (buckets[balance.agingBucket] || 0) + balance.pendingDue;
    });
    return buckets;
  }

  function nextId(prefix) {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
  }

  function nextBillNo() {
    const year = new Date().getFullYear();
    const seq = db.orders.length + 1;
    return `PSM-B-${year}-${String(seq).padStart(3, "0")}`;
  }

  function pushAlert({ kind, title, body, tab = "orders" }) {
    db.alerts.unshift({
      id: nextId("ALT"),
      kind,
      title,
      body,
      tab,
      read: false,
      createdAt: new Date().toISOString(),
    });
    if (db.alerts.length > 80) db.alerts.length = 80;
    safeSave(KEYS.alerts, db.alerts);
  }

  function markAllAlertsRead() {
    db.alerts.forEach((a) => (a.read = true));
    safeSave(KEYS.alerts, db.alerts);
  }

  function findOrCreateCustomer({ name, phone, email = "", cityCountry = "", notes = "" }) {
    const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
    let existing = cleanPhone
      ? db.customers.find((c) => String(c.phone || "").replace(/\D/g, "").slice(-10) === cleanPhone)
      : null;
    if (existing) return existing;

    const cust = {
      id: nextId("CUST"),
      name: String(name || "Walk-in Patron").trim(),
      phone: String(phone || "").trim(),
      email: String(email || "").trim(),
      cityCountry: String(cityCountry || "").trim(),
      customerSince: new Date().getFullYear(),
      creditLimitInr: 50000,
      notes: String(notes || "").trim(),
      lastRemindedAt: "",
    };
    db.customers.unshift(cust);
    safeSave(KEYS.customers, db.customers);
    return cust;
  }

  function recordLedgerEntry({ customerId, date, type, direction, amountInr, refId = "", mode = "Cash", dueDate = "", memo = "" }) {
    const amt = Math.max(0, Math.round(Number(amountInr) || 0));
    if (!customerId || amt <= 0) return null;
    const entry = {
      id: nextId("LED"),
      customerId,
      date: date || todayStr(),
      type,
      direction,
      amountInr: amt,
      refId: String(refId || "").trim(),
      mode,
      dueDate: String(dueDate || "").trim(),
      memo: String(memo || "").trim(),
    };
    db.ledger.push(entry);
    safeSave(KEYS.ledger, db.ledger);
    return entry;
  }

  function addStockLog({ sareeId, sku, delta, reason }) {
    db.stockLogs.unshift({
      id: nextId("STK"),
      sareeId,
      sku,
      delta: Number(delta) || 0,
      reason: String(reason || "").trim(),
      createdAt: new Date().toISOString(),
    });
    if (db.stockLogs.length > 200) db.stockLogs.length = 200;
    safeSave(KEYS.stockLogs, db.stockLogs);
  }

  function createBillAndOrder({
    customer,
    channel = "ONLINE",
    items = [],
    deliveryMethod = "india",
    addons = [],
    discountInr = 0,
    initialPaidInr = 0,
    paymentMode = "UPI",
    utRef = "",
    paymentPendingVerification = false,
    dueDate = "",
    notes = "",
  }) {
    const cust = customer.id
      ? db.customers.find((c) => c.id === customer.id) || findOrCreateCustomer(customer)
      : findOrCreateCustomer(customer);

    const subtotalInr = items.reduce((s, i) => s + Math.round(Number(i.rateInr) * Number(i.qty)), 0);
    const totals = computeOrderTotals({ subtotalInr, deliveryMethod, addons, discountInr });
    const billNo = nextBillNo();
    const orderId = nextId("ORD");
    const safeDue = dueDate || isoDaysOffset(7);
    const paidNow = paymentPendingVerification ? 0 : Math.min(totals.totalInr, Math.max(0, Math.round(Number(initialPaidInr) || 0)));

    const order = {
      id: orderId,
      billNo,
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      customerEmail: cust.email || customer.email || "",
      address: customer.address || cust.cityCountry || "",
      channel,
      status: paymentPendingVerification ? "PENDING_VERIFY" : paidNow >= totals.totalInr ? "CONFIRMED" : "NEW",
      deliveryMethod,
      deliveryFeeInr: totals.deliveryFeeInr,
      addons,
      addonsFeeInr: totals.addonsFeeInr,
      discountInr: totals.discountInr,
      gstAmountInr: totals.gstAmountInr,
      subtotalInr: totals.subtotalInr,
      totalInr: totals.totalInr,
      paidInr: paidNow,
      paymentMode,
      dueDate: safeDue,
      trackingCode: deliveryMethod === "pickup" ? "Studio Pickup" : "",
      utRef: String(utRef || "").trim(),
      items: items.map((i) => ({
        sareeId: i.sareeId || "",
        sku: i.sku || "",
        name: i.name,
        weave: i.weave || "Silk",
        qty: Math.max(1, Number(i.qty) || 1),
        rateInr: Math.round(Number(i.rateInr) || 0),
      })),
      notes: String(notes || "").trim(),
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    safeSave(KEYS.orders, db.orders);

    // Post Bill Debit into customer ledger
    recordLedgerEntry({
      customerId: cust.id,
      date: todayStr(),
      type: "BILL",
      direction: "DEBIT",
      amountInr: totals.totalInr,
      refId: billNo,
      mode: paymentMode,
      dueDate: safeDue,
      memo: `Bill ${billNo} (${channel.replace("_", " ")}) • ${order.items.map((i) => i.name).join(", ")}`,
    });

    if (paymentPendingVerification) {
      db.payments.unshift({
        id: nextId("PAY"),
        orderId,
        customerId: cust.id,
        customerName: cust.name,
        amountInr: totals.totalInr,
        mode: paymentMode,
        utRef: order.utRef || "PENDING",
        status: "PENDING_VERIFICATION",
        memo: `Customer submitted payment reference for ${billNo}`,
        createdAt: new Date().toISOString(),
      });
      safeSave(KEYS.payments, db.payments);
      pushAlert({
        kind: "PAYMENT_VERIFY",
        title: "UPI Payment Awaiting Verification",
        body: `${cust.name} submitted ref "${order.utRef || "UPI"}" for ₹${totals.totalInr.toLocaleString("en-IN")} (${billNo}).`,
        tab: "orders",
      });
    } else if (paidNow > 0) {
      db.payments.unshift({
        id: nextId("PAY"),
        orderId,
        customerId: cust.id,
        customerName: cust.name,
        amountInr: paidNow,
        mode: paymentMode,
        utRef: order.utRef,
        status: "VERIFIED",
        memo: `Initial payment for ${billNo}`,
        createdAt: new Date().toISOString(),
      });
      safeSave(KEYS.payments, db.payments);
      recordLedgerEntry({
        customerId: cust.id,
        date: todayStr(),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: paidNow,
        refId: order.utRef || billNo,
        mode: paymentMode,
        memo: `Payment received against ${billNo}`,
      });
    }

    if (!paymentPendingVerification) {
      pushAlert({
        kind: "NEW_ORDER",
        title: channel === "ONLINE" ? "New Online Order Received" : "New Bill Created",
        body: `${billNo} • ${cust.name} • ₹${totals.totalInr.toLocaleString("en-IN")} (${paymentMode})`,
        tab: "orders",
      });
    }

    return { order, customer: cust, totals };
  }

  function recordPayment({ customerId, orderId = "", amountInr, mode = "UPI", utRef = "", date = "", memo = "" }) {
    const amt = Math.max(0, Math.round(Number(amountInr) || 0));
    const cust = db.customers.find((c) => c.id === customerId);
    if (!cust || amt <= 0) return null;

    const payment = {
      id: nextId("PAY"),
      orderId,
      customerId,
      customerName: cust.name,
      amountInr: amt,
      mode,
      utRef: String(utRef || "").trim(),
      status: "VERIFIED",
      memo: String(memo || "Ledger payment").trim(),
      createdAt: date ? `${date}T12:00:00Z` : new Date().toISOString(),
    };
    db.payments.unshift(payment);
    safeSave(KEYS.payments, db.payments);

    const linkedOrder = orderId ? db.orders.find((o) => o.id === orderId) : null;
    if (linkedOrder) {
      linkedOrder.paidInr = Math.min(linkedOrder.totalInr, (Number(linkedOrder.paidInr) || 0) + amt);
      safeSave(KEYS.orders, db.orders);
    }

    recordLedgerEntry({
      customerId,
      date: date || todayStr(),
      type: "PAYMENT",
      direction: "CREDIT",
      amountInr: amt,
      refId: utRef || (linkedOrder ? linkedOrder.billNo : payment.id),
      mode,
      memo: memo || (linkedOrder ? `Payment against ${linkedOrder.billNo}` : "Payment on account"),
    });

    return payment;
  }

  function verifyPayment(paymentId, approve = true) {
    const pay = db.payments.find((p) => p.id === paymentId);
    // Idempotency guard: only process PENDING_VERIFICATION once
    if (!pay || pay.status !== "PENDING_VERIFICATION") return null;

    const order = db.orders.find((o) => o.id === pay.orderId);
    if (approve) {
      pay.status = "VERIFIED";
      if (order) {
        order.paidInr = Math.min(order.totalInr, (Number(order.paidInr) || 0) + pay.amountInr);
        if (order.status === "PENDING_VERIFY") order.status = "CONFIRMED";
      }
      recordLedgerEntry({
        customerId: pay.customerId,
        date: todayStr(),
        type: "PAYMENT",
        direction: "CREDIT",
        amountInr: pay.amountInr,
        refId: pay.utRef || (order ? order.billNo : pay.id),
        mode: pay.mode,
        memo: `Verified ${pay.mode} payment${order ? ` for ${order.billNo}` : ""}`,
      });
    } else {
      pay.status = "REJECTED";
      if (order && order.status === "PENDING_VERIFY") order.status = "NEW";
    }
    safeSave(KEYS.payments, db.payments);
    safeSave(KEYS.orders, db.orders);
    return pay;
  }

  function updateOrderStatus(orderId, status, trackingCode = "") {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return null;
    order.status = status;
    if (trackingCode) order.trackingCode = String(trackingCode).trim();
    safeSave(KEYS.orders, db.orders);
    return order;
  }

  function addRequirement(payload) {
    const cust = findOrCreateCustomer({
      name: payload.name,
      phone: payload.phone,
      cityCountry: payload.cityCountry || "",
    });
    const req = {
      id: nextId("REQ"),
      customerId: cust.id,
      name: String(payload.name || "").trim(),
      phone: String(payload.phone || "").trim(),
      occasion: String(payload.occasion || "").trim(),
      weavePref: String(payload.weavePref || "Any").trim(),
      colorPref: String(payload.colorPref || "").trim(),
      budgetMaxInr: Math.max(0, Math.round(Number(payload.budgetMaxInr) || 0)),
      eventDate: String(payload.eventDate || "").trim(),
      cityCountry: String(payload.cityCountry || "").trim(),
      status: "NEW",
      notes: String(payload.notes || "").trim(),
      createdAt: new Date().toISOString(),
    };
    db.requirements.unshift(req);
    safeSave(KEYS.requirements, db.requirements);
    pushAlert({
      kind: "REQUIREMENT",
      title: "New Custom Sourcing Request",
      body: `${req.name} requested ${req.weavePref} (${req.occasion || "Custom"})`,
      tab: "requirements",
    });
    return req;
  }

  function updateRequirementStatus(reqId, status, notes = null) {
    const req = db.requirements.find((r) => r.id === reqId);
    if (!req) return null;
    req.status = status;
    if (notes !== null) req.notes = String(notes).trim();
    safeSave(KEYS.requirements, db.requirements);
    return req;
  }

  function computeAnalytics(rangeDays = 0, sarees = []) {
    const cutoff = rangeDays > 0 ? new Date(Date.now() - rangeDays * 86400000).toISOString() : "";
    const filteredOrders = db.orders.filter((o) => o.status !== "CANCELLED" && (!cutoff || o.createdAt >= cutoff));
    const sareeMap = new Map(sarees.map((s) => [s.id, s]));

    let grossRevenueInr = 0;
    let collectedInr = 0;
    let estCostInr = 0;
    let unitsSold = 0;
    const byWeave = {};
    const byChannel = { ONLINE: 0, OFFLINE_WALKIN: 0, WHATSAPP: 0 };
    const byPaymentMode = {};

    filteredOrders.forEach((o) => {
      grossRevenueInr += Number(o.totalInr) || 0;
      collectedInr += Number(o.paidInr) || 0;
      byChannel[o.channel] = (byChannel[o.channel] || 0) + (Number(o.totalInr) || 0);
      byPaymentMode[o.paymentMode || "Other"] = (byPaymentMode[o.paymentMode || "Other"] || 0) + (Number(o.totalInr) || 0);
      (o.items || []).forEach((item) => {
        const qty = Number(item.qty) || 1;
        unitsSold += qty;
        const w = item.weave || "Other";
        byWeave[w] = (byWeave[w] || 0) + (Number(item.rateInr) || 0) * qty;
        const s = sareeMap.get(item.sareeId);
        const unitCost = s && Number(s.costPriceInr) > 0 ? Number(s.costPriceInr) : Math.round((Number(item.rateInr) || 0) * 0.68);
        estCostInr += unitCost * qty;
      });
    });

    const totalPendingDuesInr = getPendingDuesList().reduce((sum, x) => sum + x.balance.pendingDue, 0);
    const agingSummary = getAgingSummary();

    const topPatrons = db.customers
      .map((c) => ({ customer: c, balance: getCustomerBalance(c.id) }))
      .sort((a, b) => b.balance.totalBilled - a.balance.totalBilled)
      .slice(0, 5);

    const slowMovers = sarees
      .filter((s) => Number(s.stock) > 0 && s.status !== "Draft")
      .filter((s) => !s.createdAt || Date.now() - Number(s.createdAt) > 60 * 86400000);

    return {
      ordersCount: filteredOrders.length,
      unitsSold,
      grossRevenueInr,
      collectedInr,
      totalPendingDuesInr,
      estProfitInr: Math.max(0, grossRevenueInr - estCostInr),
      avgOrderValueInr: filteredOrders.length ? Math.round(grossRevenueInr / filteredOrders.length) : 0,
      byWeave,
      byChannel,
      byPaymentMode,
      agingSummary,
      topPatrons,
      slowMovers,
    };
  }

  function csvCell(val) {
    let s = String(val ?? "");
    // Guard Excel/Sheets formula injection on user-entered fields
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function buildCSV(headers, rows) {
    return [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\r\n");
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV(filename, headers, rows) {
    downloadFile(filename, buildCSV(headers, rows), "text/csv;charset=utf-8");
  }

  function exportFullBackupJSON(sarees) {
    db.settings.lastBackupAt = new Date().toISOString();
    safeSave(KEYS.settings, db.settings);
    const payload = {
      app: "Padmaja Saree Mandir",
      version: 2,
      exportedAt: db.settings.lastBackupAt,
      sarees,
      ...db,
    };
    downloadFile(`padmaja-backup-${todayStr()}.json`, JSON.stringify(payload, null, 2), "application/json");
    return payload;
  }

  function getDaysSinceBackup() {
    if (!db.settings.lastBackupAt) return 999;
    return daysBetween(String(db.settings.lastBackupAt).slice(0, 10), todayStr());
  }

  function createApprovalHold({ sareeId, sku, sareeName, customerId = "", customerName, customerPhone, returnDueDate, notes = "" }) {
    const rec = {
      id: nextId("APP"),
      sareeId,
      sku,
      sareeName,
      customerId,
      customerName: String(customerName || "").trim(),
      customerPhone: String(customerPhone || "").trim(),
      givenDate: todayStr(),
      returnDueDate: returnDueDate || isoDaysOffset(2),
      status: "HELD",
      notes: String(notes || "").trim(),
    };
    db.approvals.unshift(rec);
    safeSave(KEYS.approvals, db.approvals);
    pushAlert({
      kind: "APPROVAL_HOLD",
      title: "Saree Placed On Approval / Hold",
      body: `${sku} held by ${rec.customerName} (return by ${rec.returnDueDate}).`,
      tab: "inventory",
    });
    return rec;
  }

  function markApprovalReturned(approvalId) {
    const rec = db.approvals.find((a) => a.id === approvalId);
    if (!rec || rec.status !== "HELD") return null;
    rec.status = "RETURNED";
    rec.returnedDate = todayStr();
    safeSave(KEYS.approvals, db.approvals);
    return rec;
  }

  function getActiveApprovals() {
    return db.approvals.filter((a) => a.status === "HELD");
  }

  function recordReturnCredit({ customerId, orderId = "", amountInr, memo = "", restockSareeId = "" }) {
    const amt = Math.max(0, Math.round(Number(amountInr) || 0));
    const cust = db.customers.find((c) => c.id === customerId);
    if (!cust || amt <= 0) return null;
    const refId = orderId ? (db.orders.find((o) => o.id === orderId)?.billNo || orderId) : nextId("RET");
    const entry = recordLedgerEntry({
      customerId,
      date: todayStr(),
      type: "RETURN_CREDIT",
      direction: "CREDIT",
      amountInr: amt,
      refId,
      mode: "Credit Note",
      memo: memo || `Return / Exchange credit (${refId})`,
    });
    pushAlert({
      kind: "RETURN_CREDIT",
      title: "Return / Exchange Credit Recorded",
      body: `₹${amt.toLocaleString("en-IN")} credited to ${cust.name} (${refId}).`,
      tab: "customers",
    });
    return { entry, restockSareeId };
  }

  function recordWeaverEntry({ supplierId, type = "PURCHASE", amountInr, mode = "Credit", refId = "", date = "", memo = "" }) {
    const amt = Math.max(0, Math.round(Number(amountInr) || 0));
    if (!supplierId || amt <= 0) return null;
    const direction = type === "PAYMENT" || type === "RETURN" ? "CREDIT" : "DEBIT";
    const entry = {
      id: nextId("WL"),
      supplierId,
      date: date || todayStr(),
      type,
      direction,
      amountInr: amt,
      refId: String(refId || "").trim(),
      mode,
      memo: String(memo || "").trim(),
    };
    db.weaverLedger.unshift(entry);
    safeSave(KEYS.weaverLedger, db.weaverLedger);
    return entry;
  }

  function getWeaverBalance(supplierId) {
    const rows = db.weaverLedger.filter((w) => w.supplierId === supplierId);
    let purchased = 0;
    let paid = 0;
    rows.forEach((r) => {
      if (r.direction === "DEBIT") purchased += Number(r.amountInr) || 0;
      else paid += Number(r.amountInr) || 0;
    });
    return { purchased, paid, payable: Math.max(0, purchased - paid), rows };
  }

  function getAllWeaverBalances() {
    return db.suppliers.map((sup) => ({ supplier: sup, balance: getWeaverBalance(sup.id) }));
  }

  function restoreBackupPayload(parsed) {
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.customers) || !Array.isArray(parsed.ledger)) {
      throw new Error("Invalid backup file format.");
    }
    db.settings = mergeSettings(parsed.settings || DEFAULT_SETTINGS);
    db.suppliers = Array.isArray(parsed.suppliers) ? parsed.suppliers : structuredClone(DEFAULT_SUPPLIERS);
    db.customers = parsed.customers;
    db.ledger = parsed.ledger;
    db.orders = Array.isArray(parsed.orders) ? parsed.orders : [];
    db.payments = Array.isArray(parsed.payments) ? parsed.payments : [];
    db.requirements = Array.isArray(parsed.requirements) ? parsed.requirements : [];
    db.stockLogs = Array.isArray(parsed.stockLogs) ? parsed.stockLogs : [];
    db.alerts = Array.isArray(parsed.alerts) ? parsed.alerts : [];
    db.approvals = Array.isArray(parsed.approvals) ? parsed.approvals : [];
    db.weaverLedger = Array.isArray(parsed.weaverLedger) ? parsed.weaverLedger : [];
    persistAll(db);
    return Array.isArray(parsed.sarees) ? parsed.sarees : null;
  }

  function resetAllBusinessDemoData() {
    const seed = createDemoSeed();
    db.settings = structuredClone(DEFAULT_SETTINGS);
    db.suppliers = structuredClone(DEFAULT_SUPPLIERS);
    db.customers = seed.customers;
    db.ledger = seed.ledger;
    db.orders = seed.orders;
    db.payments = seed.payments;
    db.requirements = seed.requirements;
    db.stockLogs = seed.stockLogs;
    db.alerts = seed.alerts;
    db.approvals = seed.approvals;
    db.weaverLedger = seed.weaverLedger;
    persistAll(db);
  }

  global.PSMStore = {
    KEYS,
    DEFAULT_SETTINGS,
    db,
    todayStr,
    isoDaysOffset,
    daysBetween,
    persistAll: () => persistAll(db),
    saveKey: (k) => safeSave(KEYS[k], db[k]),
    computeDeliveryFee,
    computeAddonsFee,
    computeOrderTotals,
    getCustomerBalance,
    getPendingDuesList,
    getAgingSummary,
    pushAlert,
    markAllAlertsRead,
    findOrCreateCustomer,
    recordLedgerEntry,
    addStockLog,
    createBillAndOrder,
    recordPayment,
    verifyPayment,
    updateOrderStatus,
    addRequirement,
    updateRequirementStatus,
    computeAnalytics,
    csvCell,
    buildCSV,
    exportCSV,
    exportFullBackupJSON,
    getDaysSinceBackup,
    createApprovalHold,
    markApprovalReturned,
    getActiveApprovals,
    recordReturnCredit,
    recordWeaverEntry,
    getWeaverBalance,
    getAllWeaverBalances,
    restoreBackupPayload,
    resetAllBusinessDemoData,
  };
})(typeof window !== "undefined" ? window : globalThis);
