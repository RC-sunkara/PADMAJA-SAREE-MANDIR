/* ==========================================================================
   PADMAJA SAREE MANDIR — BUSINESS OPS, LEDGER (KHATA), DUES, QR & ANALYTICS
   Pure zero-dependency UI layer backed by window.PSMStore & window.PSMQR.
   ========================================================================== */
(function (global) {
  "use strict";

  const ORDER_STATUSES = ["NEW", "PENDING_VERIFY", "CONFIRMED", "FINISHING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
  const REQ_STATUSES = ["NEW", "MATCHING", "SHARED", "QUOTED", "CONVERTED", "CLOSED"];

  let ui = {
    selectedCustomerId: "",
    customerFilter: "all",
    customerSearch: "",
    orderStatusFilter: "all",
    orderChannelFilter: "all",
    duesTone: "gentle",
    analyticsRangeDays: 0,
    lastBillCustomerId: "",
    helpers: null,
  };

  function esc(s) {
    return String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function fmtInr(n) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
  }

  function fmtMoney(inr) {
    return ui.helpers ? ui.helpers.formatPrice(inr) : fmtInr(inr);
  }

  function toast(msg) {
    if (ui.helpers) ui.helpers.showToast(msg);
  }

  function wa(msg, phone = "") {
    const num = String(phone || global.PSMStore.db.settings.whatsappNumber || "919876543210").replace(/\D/g, "");
    const finalNum = num.length === 10 ? `91${num}` : num;
    window.open(`https://wa.me/${finalNum}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  function getSarees() {
    return ui.helpers ? ui.helpers.getSarees() : [];
  }

  function syncAfterMutation() {
    if (ui.helpers) ui.helpers.syncAll();
    updateAlertsBadge();
    refreshOpenTab();
  }

  function getUnreadAlertCount() {
    return global.PSMStore.db.alerts.filter((a) => !a.read).length;
  }

  function updateAlertsBadge() {
    const unread = getUnreadAlertCount();
    const badge = document.getElementById("alertsBadge");
    if (badge) {
      badge.textContent = String(unread);
      badge.hidden = unread <= 0;
    }
  }

  // ========================================================================
  // BUSINESS MODAL (Add Customer / Opening Balance / Create Bill / Payment / QR / Stock Log)
  // ========================================================================
  const bizBackdrop = () => document.getElementById("bizBackdrop");
  const bizModal = () => document.getElementById("bizModal");
  const bizTitle = () => document.getElementById("bizModalTitle");
  const bizBody = () => document.getElementById("bizModalBody");

  function openBizModal(title, html, onMount) {
    if (!bizModal()) return;
    bizTitle().textContent = title;
    bizBody().innerHTML = html;
    bizBackdrop().hidden = false;
    bizModal().hidden = false;
    if (ui.helpers) ui.helpers.syncBodyScrollLock();
    if (onMount) onMount(bizBody());
  }

  function closeBizModal() {
    if (!bizModal()) return;
    bizBackdrop().hidden = true;
    bizModal().hidden = true;
    bizBody().innerHTML = "";
    if (ui.helpers) ui.helpers.syncBodyScrollLock();
  }

  // ========================================================================
  // ALERTS DRAWER
  // ========================================================================
  function openAlertsDrawer() {
    const d = document.getElementById("alertsDrawer");
    const b = document.getElementById("alertsBackdrop");
    if (!d || !b) return;
    renderAlertsDrawer();
    b.hidden = false;
    d.hidden = false;
    requestAnimationFrame(() => d.classList.add("open"));
    d.setAttribute("aria-hidden", "false");
    if (ui.helpers) ui.helpers.syncBodyScrollLock();
  }

  function closeAlertsDrawer() {
    const d = document.getElementById("alertsDrawer");
    const b = document.getElementById("alertsBackdrop");
    if (!d || !b) return;
    d.classList.remove("open");
    d.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (!d.classList.contains("open")) {
        b.hidden = true;
        d.hidden = true;
      }
      if (ui.helpers) ui.helpers.syncBodyScrollLock();
    }, 320);
  }

  function renderAlertsDrawer() {
    const container = document.getElementById("alertsDrawerList");
    if (!container) return;
    const alerts = global.PSMStore.db.alerts;
    if (!alerts.length) {
      container.innerHTML = `<div class="empty-stage">All clear! No pending alerts.</div>`;
      return;
    }
    container.innerHTML = alerts
      .map(
        (a) => `
      <div class="alert-row ${a.read ? "is-read" : "is-unread"}">
        <div class="alert-row-top">
          <span class="demo-badge">${esc(a.kind.replace(/_/g, " "))}</span>
          <small>${esc(String(a.createdAt || "").slice(0, 10))}</small>
        </div>
        <strong>${esc(a.title)}</strong>
        <p>${esc(a.body)}</p>
        <button type="button" class="text-link-sm" data-alert-go="${esc(a.tab || "orders")}">Open section →</button>
      </div>`
      )
      .join("");
  }

  // ========================================================================
  // TAB 0: OVERVIEW & ACTION QUEUE
  // ========================================================================
  function renderOverviewTab() {
    const el = document.getElementById("studioOverviewTab");
    if (!el) return;
    const store = global.PSMStore;
    const analytics = store.computeAnalytics(30, getSarees());
    const pendingVerify = store.db.payments.filter((p) => p.status === "PENDING_VERIFICATION");
    const dues = store.getPendingDuesList();
    const overdue = dues.filter((x) => x.balance.overdueDays > 0);
    const lowStock = getSarees().filter((s) => Number(s.stock) <= 1 && s.status !== "Draft");
    const newReqs = store.db.requirements.filter((r) => r.status === "NEW" || r.status === "MATCHING");
    const heldApprovals = store.getActiveApprovals ? store.getActiveApprovals() : [];
    const weaverPayableTotal = store.getAllWeaverBalances ? store.getAllWeaverBalances().reduce((s, w) => s + w.balance.payable, 0) : 0;
    const daysSinceBackup = store.getDaysSinceBackup ? store.getDaysSinceBackup() : 0;

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Business Overview &amp; Today’s Alerts</h2>
          <p class="muted-note">Quick snapshot of orders, UPI verifications, pending khata dues, held approvals, and weavers (Demo Data).</p>
        </div>
        <div class="biz-btn-row">
          <button type="button" class="btn btn-primary btn-sm zari-shimmer" data-ov-act="bill">+ Multi-Item Bill</button>
          <button type="button" class="btn btn-outline btn-sm" data-ov-act="hold">+ Hold / Approval</button>
          <button type="button" class="btn btn-outline btn-sm" data-ov-act="payment">+ Record Payment</button>
          <button type="button" class="btn btn-outline btn-sm" data-ov-act="backup">Export Backup</button>
        </div>
      </div>

      ${
        daysSinceBackup > 7
          ? `<div class="verify-strip" style="margin-bottom:1rem;">
              <span><strong>Backup Reminder:</strong> ${daysSinceBackup >= 900 ? "No JSON backup downloaded yet on this device." : `Last backup was ${daysSinceBackup} days ago.`} Download a 1-click backup to keep your ledger safe.</span>
              <button type="button" class="btn btn-primary btn-xs" data-ov-act="backup">Download Backup Now</button>
            </div>`
          : ""
      }

      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">30-Day Revenue</span>
          <strong class="kpi-value">${fmtInr(analytics.grossRevenueInr)}</strong>
          <small class="kpi-sub">${analytics.ordersCount} orders / bills</small>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Weavers Payable</span>
          <strong class="kpi-value">${fmtInr(weaverPayableTotal)}</strong>
          <small class="kpi-sub">Credit owed to clusters</small>
        </div>
        <div class="kpi-card kpi-highlight">
          <span class="kpi-label">Total Pending Dues</span>
          <strong class="kpi-value">${fmtInr(analytics.totalPendingDuesInr)}</strong>
          <small class="kpi-sub">${dues.length} patron${dues.length === 1 ? "" : "s"} (${overdue.length} overdue)</small>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">On Approval / Held</span>
          <strong class="kpi-value">${heldApprovals.length}</strong>
          <small class="kpi-sub">${pendingVerify.length} UPI verify • ${newReqs.length} requests</small>
        </div>
      </div>

      ${
        heldApprovals.length
          ? `<div class="biz-card" style="margin-bottom:1rem;">
              <div class="biz-card-head">
                <h3>Currently On Approval / Held (Prevent Double-Selling)</h3>
                <button type="button" class="btn btn-outline btn-xs" data-ov-act="hold">+ Add Hold</button>
              </div>
              <ul class="action-queue">
                ${heldApprovals
                  .map(
                    (a) => `<li><div><strong>${esc(a.sku)} — ${esc(a.sareeName)}</strong><br/><small>Held by ${esc(a.customerName)} (${esc(a.customerPhone)}) • Return by ${esc(a.returnDueDate)}</small></div><button type="button" class="btn btn-outline btn-xs" data-app-return="${esc(a.id)}">Mark Returned</button></li>`
                  )
                  .join("")}
              </ul>
            </div>`
          : ""
      }

      <div class="biz-two-col">
        <div class="biz-card">
          <div class="biz-card-head">
            <h3>Action Required</h3>
            <button type="button" class="text-link-sm" data-ov-tab="orders">View All Orders →</button>
          </div>
          ${
            pendingVerify.length === 0 && overdue.length === 0 && lowStock.length === 0 && newReqs.length === 0
              ? `<p class="muted-note">Everything is up to date — zero urgent items.</p>`
              : `<ul class="action-queue">
                  ${pendingVerify
                    .map(
                      (p) => `<li><div><strong>Verify UPI ${fmtInr(p.amountInr)}</strong><br/><small>${esc(p.customerName)} • UTR: ${esc(p.utRef)}</small></div><button type="button" class="btn btn-primary btn-xs" data-ov-verify="${esc(p.id)}">Confirm Paid</button></li>`
                    )
                    .join("")}
                  ${overdue
                    .slice(0, 4)
                    .map(
                      ({ customer, balance }) => `<li><div><strong>Overdue ${fmtInr(balance.pendingDue)}</strong><br/><small>${esc(customer.name)} • ${balance.overdueDays}d overdue</small></div><button type="button" class="btn btn-outline btn-xs" data-ov-tab="dues">Remind</button></li>`
                    )
                    .join("")}
                  ${lowStock
                    .slice(0, 4)
                    .map(
                      (s) => `<li><div><strong>${s.stock <= 0 ? "Sold Out" : "Only 1 Left"}: ${esc(s.sku)}</strong><br/><small>${esc(s.name)}</small></div><button type="button" class="btn btn-outline btn-xs" data-ov-tab="inventory">Update Stock</button></li>`
                    )
                    .join("")}
                </ul>`
          }
        </div>

        <div class="biz-card">
          <div class="biz-card-head">
            <h3>Quick Shortcuts</h3>
          </div>
          <div class="shortcut-grid">
            <button type="button" class="shortcut-tile" data-ov-tab="customers"><strong>Customer Khata</strong><span>Open running ledgers &amp; bills</span></button>
            <button type="button" class="shortcut-tile" data-ov-tab="dues"><strong>Pending Dues</strong><span>Overdue aging &amp; WhatsApp reminders</span></button>
            <button type="button" class="shortcut-tile" data-ov-tab="analytics"><strong>Sales Analytics</strong><span>Weaves, profit, top patrons &amp; CSV</span></button>
            <button type="button" class="shortcut-tile" data-ov-tab="requirements"><strong>Requirements</strong><span>${newReqs.length} sourcing request(s)</span></button>
          </div>
        </div>
      </div>
    `;
  }

  // ========================================================================
  // TAB 1: ORDERS & PAYMENT VERIFICATION
  // ========================================================================
  function renderOrdersTab() {
    const el = document.getElementById("studioOrdersTab");
    if (!el) return;
    const store = global.PSMStore;
    const paymentsByOrder = new Map();
    store.db.payments.forEach((p) => {
      if (p.status === "PENDING_VERIFICATION") paymentsByOrder.set(p.orderId, p);
    });

    const filtered = store.db.orders.filter((o) => {
      if (ui.orderStatusFilter !== "all" && o.status !== ui.orderStatusFilter) return false;
      if (ui.orderChannelFilter !== "all" && o.channel !== ui.orderChannelFilter) return false;
      return true;
    });

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Orders, Bills &amp; Payment Verification</h2>
          <p class="muted-note">Verify customer UPI UTR references, update courier tracking, send WhatsApp updates, and print bills.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm zari-shimmer" id="ordersNewBillBtn">+ New Offline / Phone Bill</button>
      </div>

      <div class="biz-filter-row">
        <select id="ordStatusFilter" aria-label="Filter orders by status">
          <option value="all">All Statuses</option>
          ${ORDER_STATUSES.map((s) => `<option value="${s}" ${ui.orderStatusFilter === s ? "selected" : ""}>${s.replace("_", " ")}</option>`).join("")}
        </select>
        <select id="ordChannelFilter" aria-label="Filter orders by channel">
          <option value="all">All Channels</option>
          <option value="ONLINE" ${ui.orderChannelFilter === "ONLINE" ? "selected" : ""}>Online Storefront</option>
          <option value="WHATSAPP" ${ui.orderChannelFilter === "WHATSAPP" ? "selected" : ""}>WhatsApp</option>
          <option value="OFFLINE_WALKIN" ${ui.orderChannelFilter === "OFFLINE_WALKIN" ? "selected" : ""}>Walk-in / Studio</option>
        </select>
      </div>

      <div class="biz-list">
        ${
          filtered.length === 0
            ? `<div class="empty-stage">No matching orders found.</div>`
            : filtered
                .map((o) => {
                  const due = Math.max(0, (Number(o.totalInr) || 0) - (Number(o.paidInr) || 0));
                  const pendingPay = paymentsByOrder.get(o.id);
                  const delivLabel = (store.db.settings.deliveryOptions[o.deliveryMethod] || {}).label || o.deliveryMethod;
                  return `
                    <article class="biz-order-card">
                      <div class="biz-order-head">
                        <div>
                          <span class="demo-badge">${esc(o.billNo)}</span>
                          <span class="demo-badge">${esc(o.channel.replace("_", " "))}</span>
                          <span class="demo-badge ${o.status === "PENDING_VERIFY" ? "badge-solid" : ""}">${esc(o.status.replace("_", " "))}</span>
                          <h3>${esc(o.customerName)}</h3>
                          <small class="muted-note">${esc(o.customerPhone)} • ${esc(delivLabel)} • ${esc(String(o.createdAt).slice(0, 10))}</small>
                        </div>
                        <div class="biz-order-amt">
                          <strong>${fmtInr(o.totalInr)}</strong>
                          <small>Paid: ${fmtInr(o.paidInr)} • Due: ${fmtInr(due)}</small>
                          <small>${esc(o.paymentMode)}${o.utRef ? ` • Ref: ${esc(o.utRef)}` : ""}</small>
                        </div>
                      </div>
                      <p class="biz-order-items">${(o.items || []).map((i) => `${esc(i.name)} × ${i.qty}`).join(" • ")}</p>
                      ${
                        pendingPay
                          ? `<div class="verify-strip">
                              <span><strong>UPI Pending Verification:</strong> Ref <code>${esc(pendingPay.utRef)}</code> (${fmtInr(pendingPay.amountInr)})</span>
                              <div class="biz-btn-row">
                                <button type="button" class="btn btn-primary btn-xs" data-pay-approve="${esc(pendingPay.id)}">✓ Confirm Paid</button>
                                <button type="button" class="btn btn-outline btn-xs" data-pay-reject="${esc(pendingPay.id)}">Reject</button>
                              </div>
                            </div>`
                          : ""
                      }
                      <div class="biz-order-controls">
                        <select data-ord-status="${esc(o.id)}" aria-label="Order status for ${esc(o.billNo)}">
                          ${ORDER_STATUSES.map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s.replace("_", " ")}</option>`).join("")}
                        </select>
                        <input type="text" data-ord-track="${esc(o.id)}" value="${esc(o.trackingCode || "")}" placeholder="Courier / Tracking No." aria-label="Tracking number" />
                        <button type="button" class="btn btn-outline btn-xs" data-ord-save="${esc(o.id)}">Save</button>
                        ${due > 0 ? `<button type="button" class="btn btn-outline btn-xs" data-ord-pay="${esc(o.id)}">+ Payment</button>` : ""}
                        <button type="button" class="btn btn-outline btn-xs" data-ord-print="${esc(o.id)}">Print Bill</button>
                        <button type="button" class="btn btn-outline btn-xs" data-ord-wa="${esc(o.id)}">WhatsApp Update</button>
                      </div>
                    </article>`;
                })
                .join("")
        }
      </div>
    `;
  }

  // ========================================================================
  // TAB 2: CUSTOMERS & LEDGER BOOKS (KHATA)
  // ========================================================================
  function renderCustomersTab() {
    const el = document.getElementById("studioCustomersTab");
    if (!el) return;
    const store = global.PSMStore;

    if (ui.selectedCustomerId) {
      const cust = store.db.customers.find((c) => c.id === ui.selectedCustomerId);
      if (cust) {
        renderCustomerDetail(el, cust);
        return;
      }
      ui.selectedCustomerId = "";
    }

    const q = ui.customerSearch.trim().toLowerCase();
    const list = store.db.customers
      .map((c) => ({ c, b: store.getCustomerBalance(c.id) }))
      .filter(({ c, b }) => {
        if (ui.customerFilter === "due" && b.pendingDue <= 0) return false;
        if (ui.customerFilter === "overdue" && b.overdueDays <= 0) return false;
        if (q && !`${c.name} ${c.phone} ${c.cityCountry} ${c.notes}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.b.pendingDue - a.b.pendingDue);

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Long-Standing Customer Ledger Books (Khata)</h2>
          <p class="muted-note">Append-only running accounts: record opening notebook balances, itemized bills, partial payments, and print statements.</p>
        </div>
        <div class="biz-btn-row">
          <button type="button" class="btn btn-outline btn-sm" id="custNewBillBtn">+ Create Bill</button>
          <button type="button" class="btn btn-primary btn-sm zari-shimmer" id="custAddBtn">+ Add Patron</button>
        </div>
      </div>

      <div class="biz-filter-row">
        <input type="search" id="custSearchInput" placeholder="Search patron name, phone, city..." value="${esc(ui.customerSearch)}" />
        <select id="custFilterSelect" aria-label="Filter patrons">
          <option value="all" ${ui.customerFilter === "all" ? "selected" : ""}>All Patrons</option>
          <option value="due" ${ui.customerFilter === "due" ? "selected" : ""}>With Pending Due</option>
          <option value="overdue" ${ui.customerFilter === "overdue" ? "selected" : ""}>Overdue Only</option>
        </select>
      </div>

      <div class="table-wrap">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Patron</th>
              <th>Since</th>
              <th>Total Billed</th>
              <th>Paid</th>
              <th>Pending Due</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              list.length === 0
                ? `<tr><td colspan="7" class="muted-note">No matching patrons found.</td></tr>`
                : list
                    .map(
                      ({ c, b }) => `
                  <tr>
                    <td><strong>${esc(c.name)}</strong><br/><small class="muted-note">${esc(c.phone)} • ${esc(c.cityCountry)}</small></td>
                    <td>${esc(c.customerSince || "—")}</td>
                    <td>${fmtInr(b.totalBilled)}</td>
                    <td>${fmtInr(b.totalPaid)}</td>
                    <td><strong>${fmtInr(b.pendingDue)}</strong></td>
                    <td><span class="demo-badge ${b.overdueDays > 0 ? "badge-solid" : ""}">${esc(b.agingBucket)}</span></td>
                    <td>
                      <button type="button" class="btn btn-primary btn-xs" data-cust-open="${esc(c.id)}">Open Khata</button>
                    </td>
                  </tr>`
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;
  }

  function renderCustomerDetail(el, cust) {
    const store = global.PSMStore;
    const bal = store.getCustomerBalance(cust.id);
    const upiUri = global.PSMQR.buildUpiUri({
      vpa: store.db.settings.upiId,
      payeeName: store.db.settings.upiPayeeName,
      amountInr: bal.pendingDue,
      note: `Pending Due ${cust.name}`,
      ref: cust.id,
    });

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <button type="button" class="text-link-sm" id="custBackBtn">← All Patrons</button>
          <h2 style="margin-top:0.35rem;">${esc(cust.name)}</h2>
          <p class="muted-note">${esc(cust.phone)} • ${esc(cust.cityCountry)} • Patron since ${esc(cust.customerSince || "—")}</p>
        </div>
        <div class="biz-btn-row">
          <button type="button" class="btn btn-outline btn-xs" id="ledgerOpeningBtn">+ Opening Balance</button>
          <button type="button" class="btn btn-outline btn-xs" id="ledgerBillBtn">+ New Bill</button>
          <button type="button" class="btn btn-primary btn-xs zari-shimmer" id="ledgerPayBtn">+ Record Payment</button>
          <button type="button" class="btn btn-outline btn-xs" id="ledgerReturnBtn">+ Return Credit</button>
          <button type="button" class="btn btn-outline btn-xs" id="ledgerPrintBtn">Print Statement</button>
          <button type="button" class="btn btn-outline btn-xs" id="ledgerWaBtn">WhatsApp Summary</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-label">Total Billed</span><strong class="kpi-value">${fmtInr(bal.totalBilled)}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Total Paid</span><strong class="kpi-value">${fmtInr(bal.totalPaid)}</strong></div>
        <div class="kpi-card kpi-highlight"><span class="kpi-label">Pending Due</span><strong class="kpi-value">${fmtInr(bal.pendingDue)}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Aging Status</span><strong class="kpi-value" style="font-size:1.35rem;">${esc(bal.agingBucket)}</strong></div>
      </div>

      ${cust.notes ? `<p class="security-note" style="margin-bottom:1rem;"><strong>Notes:</strong> ${esc(cust.notes)}</p>` : ""}

      <div class="table-wrap">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Particulars &amp; Ref</th>
              <th>Mode</th>
              <th>Due Date</th>
              <th>Debit (+)</th>
              <th>Credit (−)</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            ${
              bal.rows.length === 0
                ? `<tr><td colspan="8" class="muted-note">No ledger entries yet. Add an Opening Balance or New Bill.</td></tr>`
                : bal.rows
                    .map(
                      (r) => `
                  <tr>
                    <td>${esc(r.date)}</td>
                    <td><span class="demo-badge">${esc(r.type.replace(/_/g, " "))}</span></td>
                    <td>${esc(r.memo)}${r.refId ? `<br/><small class="muted-note">Ref: ${esc(r.refId)}</small>` : ""}</td>
                    <td>${esc(r.mode || "—")}</td>
                    <td>${esc(r.dueDate || "—")}</td>
                    <td>${r.direction === "DEBIT" ? `<strong>${fmtInr(r.amountInr)}</strong>` : "—"}</td>
                    <td>${r.direction === "CREDIT" ? `<strong>${fmtInr(r.amountInr)}</strong>` : "—"}</td>
                    <td><strong>${fmtInr(r.runningBalanceInr)}</strong></td>
                  </tr>`
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>

      ${
        bal.pendingDue > 0
          ? `<div class="upi-inline-panel">
              <div>
                <span class="section-kicker">SIMPLIFIED DUE PAYMENT QR</span>
                <h3>Scan to Clear Pending Balance: ${fmtInr(bal.pendingDue)}</h3>
                <p class="muted-note">UPI ID: <code>${esc(store.db.settings.upiId)}</code></p>
                <div class="biz-btn-row" style="margin-top:0.65rem;">
                  <button type="button" class="btn btn-outline btn-xs" data-copy-text="${esc(store.db.settings.upiId)}">Copy UPI ID</button>
                  <a href="${esc(upiUri)}" class="btn btn-outline btn-xs">Open UPI App</a>
                  <button type="button" class="btn btn-outline btn-xs" id="ledgerQrDlBtn">Download QR</button>
                </div>
              </div>
              <div class="qr-box">${global.PSMQR.renderQrSvg(upiUri, { size: 150, label: `UPI QR for ${fmtInr(bal.pendingDue)}` })}</div>
            </div>`
          : ""
      }
    `;

    const dlBtn = document.getElementById("ledgerQrDlBtn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        global.PSMQR.downloadQrPng(upiUri, `padmaja-due-${cust.id}.png`);
        toast("UPI QR downloaded");
      });
    }
  }

  // ========================================================================
  // TAB 3: PENDING DUES & REMINDERS
  // ========================================================================
  function buildReminderMessage(cust, bal, tone) {
    const s = global.PSMStore.db.settings;
    const billLines = bal.unpaidBills.slice(0, 4).map((b) => `• ${b.refId || "Account Balance"}: ${fmtInr(b.unpaidInr)} (due ${b.dueDate})`).join("\n");
    if (tone === "today") {
      return `Namaste ${cust.name} 🙏\nWarm greetings from ${s.storeName}. A gentle note that your pending balance of ${fmtInr(bal.pendingDue)} is due today.\n${billLines}\n\nYou can pay conveniently via UPI: ${s.upiId}\nThank you for your continued trust since ${cust.customerSince || 1996}.`;
    }
    if (tone === "overdue") {
      return `Namaste ${cust.name} 🙏\nWe hope you are doing well. From our studio ledger book, ${fmtInr(bal.pendingDue)} has been pending (${bal.overdueDays} days past due date):\n${billLines}\n\nWhenever convenient, please settle via UPI: ${s.upiId} or reply here if you need any help or cash pickup. Warm regards, Padmaja Saree Mandir.`;
    }
    return `Namaste ${cust.name} 🙏\nWarm greetings from ${s.storeName}. Sharing your current khata summary — pending balance: ${fmtInr(bal.pendingDue)}.\n${billLines}\n\nUPI ID for easy settlement: ${s.upiId}\nLet us know if you would like a printable bill statement. Thank you!`;
  }

  function renderDuesTab() {
    const el = document.getElementById("studioDuesTab");
    if (!el) return;
    const store = global.PSMStore;
    const dues = store.getPendingDuesList();
    const aging = store.getAgingSummary();
    const today = store.todayStr();

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Pending Dues &amp; Reminder Center</h2>
          <p class="muted-note">Prioritized aging view with polite one-tap WhatsApp reminders and anti-spam daily tracking.</p>
        </div>
        <select id="duesToneSelect" aria-label="Reminder message tone">
          <option value="gentle" ${ui.duesTone === "gentle" ? "selected" : ""}>Tone: Gentle Reminder</option>
          <option value="today" ${ui.duesTone === "today" ? "selected" : ""}>Tone: Due Today</option>
          <option value="overdue" ${ui.duesTone === "overdue" ? "selected" : ""}>Tone: Overdue Follow-up</option>
        </select>
      </div>

      <div class="aging-strip">
        ${Object.entries(aging)
          .map(
            ([label, amt]) => `<div class="aging-pill ${label.includes("Overdue") && amt > 0 ? "is-alert" : ""}"><span>${esc(label)}</span><strong>${fmtInr(amt)}</strong></div>`
          )
          .join("")}
      </div>

      <div class="biz-list">
        ${
          dues.length === 0
            ? `<div class="empty-stage">No pending dues! Every ledger account is settled.</div>`
            : dues
                .map(({ customer, balance }) => {
                  const remindedToday = customer.lastRemindedAt && customer.lastRemindedAt.slice(0, 10) === today;
                  return `
                    <article class="biz-order-card">
                      <div class="biz-order-head">
                        <div>
                          <span class="demo-badge ${balance.overdueDays > 0 ? "badge-solid" : ""}">${esc(balance.agingBucket)}</span>
                          ${remindedToday ? `<span class="demo-badge">Reminded Today</span>` : ""}
                          <h3>${esc(customer.name)}</h3>
                          <small class="muted-note">${esc(customer.phone)} • Oldest due: ${esc(balance.oldestUnpaidDueDate || "—")} (${balance.overdueDays > 0 ? `${balance.overdueDays}d overdue` : `${Math.abs(balance.overdueDays)}d left`})</small>
                        </div>
                        <div class="biz-order-amt">
                          <strong>${fmtInr(balance.pendingDue)}</strong>
                          <small>Total Billed: ${fmtInr(balance.totalBilled)}</small>
                        </div>
                      </div>
                      <div class="biz-btn-row" style="margin-top:0.75rem;">
                        <button type="button" class="btn btn-primary btn-xs zari-shimmer" data-due-wa="${esc(customer.id)}">Send WhatsApp Reminder</button>
                        <button type="button" class="btn btn-outline btn-xs" data-due-qr="${esc(customer.id)}">Show UPI QR</button>
                        <button type="button" class="btn btn-outline btn-xs" data-due-pay="${esc(customer.id)}">+ Record Payment</button>
                        <button type="button" class="btn btn-outline btn-xs" data-due-khata="${esc(customer.id)}">Open Khata</button>
                      </div>
                    </article>`;
                })
                .join("")
        }
      </div>
      <p class="security-note" style="margin-top:1rem;"><strong>Automation Note:</strong> In Phase 1 (static site), reminders open pre-filled in WhatsApp with one tap. In Phase 2 (backend + WhatsApp Cloud API), scheduled 9 AM IST daily digests can run automatically.</p>
    `;
  }

  // ========================================================================
  // TAB 4: REQUIREMENTS / CUSTOM SOURCING BOARD
  // ========================================================================
  function renderRequirementsTab() {
    const el = document.getElementById("studioRequirementsTab");
    if (!el) return;
    const reqs = global.PSMStore.db.requirements;

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Customer Requirements &amp; Sourcing Requests</h2>
          <p class="muted-note">Bridal trousseau inquiries, color/weave requests, and sold-out weave sourcing leads submitted from the storefront.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm zari-shimmer" id="addReqManualBtn">+ Add Request</button>
      </div>

      <div class="biz-list">
        ${
          reqs.length === 0
            ? `<div class="empty-stage">No customer sourcing requests yet.</div>`
            : reqs
                .map(
                  (r) => `
                <article class="biz-order-card">
                  <div class="biz-order-head">
                    <div>
                      <span class="demo-badge">${esc(r.status)}</span>
                      <span class="demo-badge">${esc(r.weavePref || "Any Weave")}</span>
                      <h3>${esc(r.name)}</h3>
                      <small class="muted-note">${esc(r.phone)} • ${esc(r.cityCountry || "—")} • Event: ${esc(r.eventDate || "Flexible")}</small>
                    </div>
                    <div class="biz-order-amt">
                      <strong>${r.budgetMaxInr ? `Up to ${fmtInr(r.budgetMaxInr)}` : "Flexible Budget"}</strong>
                      <small>${esc(r.occasion || "Custom")}</small>
                    </div>
                  </div>
                  <p class="biz-order-items"><strong>Color / Motif:</strong> ${esc(r.colorPref || "Open to suggestions")}<br/><strong>Notes:</strong> ${esc(r.notes || "—")}</p>
                  <div class="biz-order-controls">
                    <select data-req-status="${esc(r.id)}" aria-label="Requirement status">
                      ${REQ_STATUSES.map((s) => `<option value="${s}" ${r.status === s ? "selected" : ""}>${s}</option>`).join("")}
                    </select>
                    <button type="button" class="btn btn-outline btn-xs" data-req-wa="${esc(r.id)}">Reply on WhatsApp</button>
                    <button type="button" class="btn btn-primary btn-xs" data-req-bill="${esc(r.id)}">Convert to Bill</button>
                  </div>
                </article>`
                )
                .join("")
        }
      </div>
    `;
  }

  // ========================================================================
  // TAB 5: SALES & BUSINESS ANALYTICS (ZERO-DEPENDENCY SVG CHARTS)
  // ========================================================================
  function renderBarChartSvg(entries, emptyLabel = "No data") {
    const clean = Object.entries(entries).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    if (!clean.length) return `<p class="muted-note">${esc(emptyLabel)}</p>`;
    const maxVal = Math.max(...clean.map(([, v]) => v), 1);
    const barH = 30;
    const gap = 12;
    const totalH = clean.length * (barH + gap) + 10;
    return `
      <svg viewBox="0 0 460 ${totalH}" class="biz-bar-chart" role="img" aria-label="Revenue breakdown bar chart">
        ${clean
          .map(([label, val], idx) => {
            const y = idx * (barH + gap) + 4;
            const w = Math.max(8, Math.round((val / maxVal) * 230));
            return `
              <text x="0" y="${y + 19}" fill="#6E0D19" font-size="12" font-weight="600">${esc(label.replace(/_/g, " "))}</text>
              <rect x="135" y="${y + 4}" width="230" height="18" rx="4" fill="#FAF6F0" stroke="#A67C1E" stroke-opacity="0.35"/>
              <rect x="135" y="${y + 4}" width="${w}" height="18" rx="4" fill="${idx % 2 === 0 ? "#6E0D19" : "#A67C1E"}"/>
              <text x="373" y="${y + 18}" fill="#6E0D19" font-size="11.5" font-weight="700">${esc(fmtInr(val))}</text>
            `;
          })
          .join("")}
      </svg>`;
  }

  function renderAnalyticsTab() {
    const el = document.getElementById("studioAnalyticsTab");
    if (!el) return;
    const store = global.PSMStore;
    const data = store.computeAnalytics(ui.analyticsRangeDays, getSarees());

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Sales, Profit &amp; Inventory Analytics</h2>
          <p class="muted-note">Estimated profit uses Cost Price entered per saree (defaults to 68% COGS estimate if unset).</p>
        </div>
        <div class="biz-btn-row">
          <select id="analyticsRangeSelect" aria-label="Analytics time range">
            <option value="0" ${ui.analyticsRangeDays === 0 ? "selected" : ""}>All Time</option>
            <option value="7" ${ui.analyticsRangeDays === 7 ? "selected" : ""}>Last 7 Days</option>
            <option value="30" ${ui.analyticsRangeDays === 30 ? "selected" : ""}>Last 30 Days</option>
            <option value="90" ${ui.analyticsRangeDays === 90 ? "selected" : ""}>Last 90 Days</option>
            <option value="365" ${ui.analyticsRangeDays === 365 ? "selected" : ""}>Last 1 Year</option>
          </select>
          <button type="button" class="btn btn-outline btn-xs" id="csvSalesBtn">Sales CSV</button>
          <button type="button" class="btn btn-outline btn-xs" id="csvDuesBtn">Dues CSV</button>
          <button type="button" class="btn btn-outline btn-xs" id="csvLedgerBtn">Ledger CSV</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-label">Gross Revenue</span><strong class="kpi-value">${fmtInr(data.grossRevenueInr)}</strong><small class="kpi-sub">${data.ordersCount} bills • ${data.unitsSold} pcs</small></div>
        <div class="kpi-card"><span class="kpi-label">Collected</span><strong class="kpi-value">${fmtInr(data.collectedInr)}</strong><small class="kpi-sub">Avg bill ${fmtInr(data.avgOrderValueInr)}</small></div>
        <div class="kpi-card kpi-highlight"><span class="kpi-label">Pending Dues</span><strong class="kpi-value">${fmtInr(data.totalPendingDuesInr)}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Est. Gross Profit</span><strong class="kpi-value">${fmtInr(data.estProfitInr)}</strong></div>
      </div>

      <div class="biz-two-col">
        <div class="biz-card"><h3>Revenue by Weave</h3>${renderBarChartSvg(data.byWeave)}</div>
        <div class="biz-card"><h3>Sales Channel Split</h3>${renderBarChartSvg(data.byChannel)}</div>
        <div class="biz-card"><h3>Payment Mode Breakdown</h3>${renderBarChartSvg(data.byPaymentMode)}</div>
        <div class="biz-card"><h3>Pending Dues Aging</h3>${renderBarChartSvg(data.agingSummary, "All accounts settled")}</div>
      </div>

      <div class="biz-two-col" style="margin-top:1.1rem;">
        <div class="biz-card">
          <h3>Top Loyal Patrons (Lifetime Billed)</h3>
          <table class="ledger-table">
            <thead><tr><th>Patron</th><th>Billed</th><th>Pending</th></tr></thead>
            <tbody>
              ${data.topPatrons
                .map(({ customer, balance }) => `<tr><td>${esc(customer.name)}</td><td>${fmtInr(balance.totalBilled)}</td><td>${fmtInr(balance.pendingDue)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="biz-card">
          <h3>Slow-Moving Stock (&gt;60 Days)</h3>
          ${
            data.slowMovers.length === 0
              ? `<p class="muted-note">No aging inventory older than 60 days.</p>`
              : `<ul class="action-queue">${data.slowMovers
                  .map((s) => `<li><div><strong>${esc(s.name)}</strong><br/><small>${esc(s.sku)} • Stock: ${s.stock}</small></div><strong>${fmtInr(s.priceInr)}</strong></li>`)
                  .join("")}</ul>`
          }
        </div>
      </div>
    `;
  }

  // ========================================================================
  // TAB 6: SETTINGS, SUPPLIERS & BACKUP
  // ========================================================================
  function renderSettingsTab() {
    const el = document.getElementById("studioSettingsTab");
    if (!el) return;
    const s = global.PSMStore.db.settings;

    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Business Settings, Delivery Slabs &amp; Backups</h2>
          <p class="muted-note">All settings save locally in demo mode. Never put real bank secrets or private customer data on a public repo.</p>
        </div>
        <div class="biz-btn-row">
          <button type="button" class="btn btn-outline btn-xs" id="exportBackupBtn">Export JSON Backup</button>
          <label class="btn btn-outline btn-xs" style="cursor:pointer;">Import JSON Backup<input type="file" id="importBackupInput" accept="application/json" hidden /></label>
          <button type="button" class="btn btn-outline btn-xs" id="exportInvCsvBtn">Inventory CSV</button>
        </div>
      </div>

      <form id="bizSettingsForm" class="studio-form">
        <div class="form-grid">
          <div class="form-field"><label for="setStoreName">Store Name</label><input id="setStoreName" type="text" value="${esc(s.storeName)}" required /></div>
          <div class="form-field"><label for="setPhone">WhatsApp Number (digits only, with 91)</label><input id="setPhone" type="text" value="${esc(s.whatsappNumber)}" required /></div>
          <div class="form-field"><label for="setUpiId">UPI ID (VPA for QR)</label><input id="setUpiId" type="text" value="${esc(s.upiId)}" required /></div>
          <div class="form-field"><label for="setUpiName">UPI Payee Name</label><input id="setUpiName" type="text" value="${esc(s.upiPayeeName)}" required /></div>
          <div class="form-field span-2"><label for="setAddress">Studio Address</label><input id="setAddress" type="text" value="${esc(s.studioAddress)}" /></div>
          <div class="form-field span-2"><label for="setBank">Bank Details (printed on bills)</label><input id="setBank" type="text" value="${esc(s.bankDetails)}" /></div>
          <div class="form-field"><label for="setLocalFee">Local Delivery Fee (₹)</label><input id="setLocalFee" type="number" min="0" value="${esc(s.deliveryOptions.local.feeInr)}" /></div>
          <div class="form-field"><label for="setIndiaFee">Pan-India Courier Fee (₹)</label><input id="setIndiaFee" type="number" min="0" value="${esc(s.deliveryOptions.india.feeInr)}" /></div>
          <div class="form-field"><label for="setIntlFee">International DHL Fee (₹)</label><input id="setIntlFee" type="number" min="0" value="${esc(s.deliveryOptions.international.feeInr)}" /></div>
          <div class="form-field"><label for="setFreeIndia">Free Pan-India Above (₹)</label><input id="setFreeIndia" type="number" min="0" value="${esc(s.deliveryOptions.india.freeAboveInr)}" /></div>
          <div class="form-field"><label for="setFallPico">Fall &amp; Pico Add-on (₹)</label><input id="setFallPico" type="number" min="0" value="${esc(s.addons.fallPico.priceInr)}" /></div>
          <div class="form-field"><label for="setBlouse">Blouse Stitching Add-on (₹)</label><input id="setBlouse" type="number" min="0" value="${esc(s.addons.blouseStitch.priceInr)}" /></div>
          <div class="form-field"><label for="setGift">Bridal Gift Box Add-on (₹)</label><input id="setGift" type="number" min="0" value="${esc(s.addons.giftBox.priceInr)}" /></div>
          <div class="form-field"><label for="setGstin">GSTIN (optional)</label><input id="setGstin" type="text" value="${esc(s.gstin)}" placeholder="Leave blank for Non-GST Cash Memo" /></div>
          <div class="form-field"><label for="setHsn">Silk HSN Code</label><input id="setHsn" type="text" value="${esc(s.defaultHsn)}" /></div>
          <div class="form-field"><label for="setGstRate">GST Rate (%)</label><input id="setGstRate" type="number" min="0" max="28" value="${esc(s.gstRatePct)}" /></div>
          <div class="form-field span-2">
            <label class="checkbox-inline"><input id="setGstEnabled" type="checkbox" ${s.gstEnabled ? "checked" : ""} /><span>Enable GST line item on new bills &amp; checkout</span></label>
          </div>
          <div class="form-field span-2">
            <label class="checkbox-inline"><input id="setHcQr" type="checkbox" ${s.highContrastQrPrint ? "checked" : ""} /><span>Use pure black/white QR on printed paper bills for older scanners</span></label>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary zari-shimmer">Save Business Settings</button>
        </div>
      </form>
    `;
  }

  // ========================================================================
  // MODALS: ADD CUSTOMER, OPENING BALANCE, CREATE BILL, RECORD PAYMENT, QR, STOCK LOG
  // ========================================================================
  function openAddCustomerModal() {
    openBizModal(
      "Add Long-Standing Patron",
      `<form id="addCustForm" class="auth-form">
        <input id="ncName" type="text" placeholder="Full Name *" required />
        <input id="ncPhone" type="tel" placeholder="WhatsApp / Mobile *" required />
        <input id="ncEmail" type="email" placeholder="Email (optional)" />
        <input id="ncCity" type="text" placeholder="City & Country (e.g., Hyderabad, India)" />
        <input id="ncSince" type="number" min="1990" max="2030" value="${new Date().getFullYear()}" placeholder="Patron Since Year" />
        <input id="ncLimit" type="number" min="0" value="50000" placeholder="Soft Credit Limit (₹)" />
        <textarea id="ncNotes" rows="2" placeholder="Preferences / family notes"></textarea>
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Save Patron</button>
      </form>`,
      (root) => {
        root.querySelector("#addCustForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const cust = {
            id: `CUST-${Date.now().toString(36).toUpperCase()}`,
            name: root.querySelector("#ncName").value.trim(),
            phone: root.querySelector("#ncPhone").value.trim(),
            email: root.querySelector("#ncEmail").value.trim(),
            cityCountry: root.querySelector("#ncCity").value.trim(),
            customerSince: Number(root.querySelector("#ncSince").value) || new Date().getFullYear(),
            creditLimitInr: Math.max(0, Number(root.querySelector("#ncLimit").value) || 0),
            notes: root.querySelector("#ncNotes").value.trim(),
            lastRemindedAt: "",
          };
          if (!cust.name || !cust.phone) return toast("Name and phone are required.");
          global.PSMStore.db.customers.unshift(cust);
          global.PSMStore.saveKey("customers");
          ui.selectedCustomerId = cust.id;
          closeBizModal();
          syncAfterMutation();
          toast(`Added patron "${cust.name}"`);
        });
      }
    );
  }

  function openOpeningBalanceModal(customerId) {
    const cust = global.PSMStore.db.customers.find((c) => c.id === customerId);
    if (!cust) return;
    openBizModal(
      `Opening Balance — ${cust.name}`,
      `<form id="openBalForm" class="auth-form">
        <p class="muted-note">Carry forward a pending balance from your paper ledger book.</p>
        <input id="obAmt" type="number" min="1" placeholder="Amount Owed (₹) *" required />
        <input id="obDate" type="date" value="${global.PSMStore.todayStr()}" required />
        <input id="obDue" type="date" value="${global.PSMStore.isoDaysOffset(7)}" />
        <input id="obRef" type="text" placeholder="Notebook Ref (e.g., KHATA-2025-P14)" />
        <input id="obMemo" type="text" placeholder="Memo *" value="Carried forward from paper khata book" required />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Add Opening Balance</button>
      </form>`,
      (root) => {
        root.querySelector("#openBalForm").addEventListener("submit", (e) => {
          e.preventDefault();
          global.PSMStore.recordLedgerEntry({
            customerId,
            date: root.querySelector("#obDate").value,
            type: "OPENING_BALANCE",
            direction: "DEBIT",
            amountInr: Number(root.querySelector("#obAmt").value),
            refId: root.querySelector("#obRef").value.trim() || "NOTEBOOK",
            mode: "Credit",
            dueDate: root.querySelector("#obDue").value,
            memo: root.querySelector("#obMemo").value.trim(),
          });
          closeBizModal();
          syncAfterMutation();
          toast("Opening balance added to khata");
        });
      }
    );
  }

  function openRecordPaymentModal(customerId, orderId = "") {
    const cust = global.PSMStore.db.customers.find((c) => c.id === customerId);
    if (!cust) return;
    const bal = global.PSMStore.getCustomerBalance(customerId);
    const linked = orderId ? global.PSMStore.db.orders.find((o) => o.id === orderId) : null;
    const suggested = linked ? Math.max(0, linked.totalInr - linked.paidInr) : bal.pendingDue;

    openBizModal(
      `Record Payment — ${cust.name}`,
      `<form id="recPayForm" class="auth-form">
        <p class="muted-note">Current Pending Balance: <strong>${fmtInr(bal.pendingDue)}</strong></p>
        <input id="rpAmt" type="number" min="1" value="${suggested || ""}" placeholder="Amount Received (₹) *" required />
        <select id="rpMode">
          <option value="UPI">UPI</option>
          <option value="Cash">Cash</option>
          <option value="Bank">Bank Transfer / NEFT</option>
          <option value="Card">Card</option>
          <option value="Cheque">Cheque</option>
        </select>
        <input id="rpDate" type="date" value="${global.PSMStore.todayStr()}" required />
        <input id="rpRef" type="text" placeholder="UTR / Receipt No. (optional)" />
        <input id="rpMemo" type="text" placeholder="Memo" value="${esc(linked ? `Payment against ${linked.billNo}` : "Payment on account")}" />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Save Payment to Ledger</button>
      </form>`,
      (root) => {
        root.querySelector("#recPayForm").addEventListener("submit", (e) => {
          e.preventDefault();
          global.PSMStore.recordPayment({
            customerId,
            orderId,
            amountInr: Number(root.querySelector("#rpAmt").value),
            mode: root.querySelector("#rpMode").value,
            date: root.querySelector("#rpDate").value,
            utRef: root.querySelector("#rpRef").value.trim(),
            memo: root.querySelector("#rpMemo").value.trim(),
          });
          closeBizModal();
          syncAfterMutation();
          toast("Payment recorded in khata");
        });
      }
    );
  }

  function openCreateBillModal(prefill = {}) {
    const store = global.PSMStore;
    const sarees = getSarees().filter((s) => Number(s.stock) > 0 && s.status !== "Draft");
    const customers = store.db.customers;
    const sareeOptions = `<option value="">Custom / Manual item</option>${sarees
      .map((s) => `<option value="${esc(s.id)}" data-rate="${s.priceInr}">${esc(s.name)} • ${fmtInr(s.priceInr)} (Stock: ${s.stock})</option>`)
      .join("")}`;

    const makeLineHtml = (idx, initialCustom = "", initialRate = "") => `
      <div class="bill-line-row" data-bill-line="${idx}">
        <select class="bl-saree" aria-label="Select saree">${sareeOptions}</select>
        <input type="text" class="bl-name" placeholder="Item description" value="${esc(initialCustom)}" />
        <input type="number" class="bl-qty" min="1" value="1" aria-label="Qty" />
        <input type="number" class="bl-rate" min="1" placeholder="Rate ₹" value="${initialRate}" aria-label="Rate" />
        <button type="button" class="btn btn-outline btn-xs bl-remove" aria-label="Remove line">×</button>
      </div>`;

    openBizModal(
      "Multi-Item Wedding / Studio Bill",
      `<form id="createBillForm" class="auth-form">
        <select id="cbCustomer">
          <option value="">-- Select Existing Patron --</option>
          ${customers.map((c) => `<option value="${esc(c.id)}" ${prefill.customerId === c.id ? "selected" : ""}>${esc(c.name)} (${esc(c.phone)})</option>`).join("")}
        </select>
        <div class="biz-two-col" style="gap:0.5rem;">
          <input id="cbNewName" type="text" placeholder="Or new patron name" value="${esc(prefill.name || "")}" />
          <input id="cbNewPhone" type="tel" placeholder="Phone number" value="${esc(prefill.phone || "")}" />
        </div>
        <div id="billLinesContainer" class="bill-lines-container">${makeLineHtml(0, prefill.customItem || "", prefill.rateInr || "")}</div>
        <button type="button" class="btn btn-outline btn-xs" id="addBillLineBtn">+ Add Another Saree / Item</button>
        <div class="biz-two-col" style="gap:0.5rem;">
          <select id="cbChannel"><option value="OFFLINE_WALKIN">Walk-in / Studio</option><option value="WHATSAPP">WhatsApp</option><option value="ONLINE">Online</option></select>
          <select id="cbDelivery">
            ${Object.entries(store.db.settings.deliveryOptions).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join("")}
          </select>
        </div>
        <div class="biz-two-col" style="gap:0.5rem;">
          <input id="cbDiscount" type="number" min="0" value="0" placeholder="Discount (₹)" />
          <input id="cbDue" type="date" value="${store.isoDaysOffset(7)}" aria-label="Due date" />
        </div>
        <div class="biz-two-col" style="gap:0.5rem;">
          <input id="cbPaidUpi" type="number" min="0" value="0" placeholder="Paid by UPI (₹)" />
          <input id="cbPaidCash" type="number" min="0" value="0" placeholder="Paid by Cash (₹)" />
        </div>
        <div id="cbLiveTotal" class="verify-strip"><span>Live Bill Total:</span><strong>₹0</strong></div>
        <input id="cbNotes" type="text" placeholder="Bill notes / token advance memo" value="${esc(prefill.notes || "")}" />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Save Bill &amp; Update Khata</button>
      </form>`,
      (root) => {
        const container = root.querySelector("#billLinesContainer");
        let lineCounter = 1;

        function recalcTotal() {
          let sub = 0;
          container.querySelectorAll(".bill-line-row").forEach((row) => {
            const qty = Math.max(1, Number(row.querySelector(".bl-qty").value) || 1);
            const rate = Math.max(0, Number(row.querySelector(".bl-rate").value) || 0);
            sub += qty * rate;
          });
          const disc = Math.max(0, Number(root.querySelector("#cbDiscount").value) || 0);
          const totals = store.computeOrderTotals({ subtotalInr: sub, deliveryMethod: root.querySelector("#cbDelivery").value, discountInr: disc });
          const paid = (Number(root.querySelector("#cbPaidUpi").value) || 0) + (Number(root.querySelector("#cbPaidCash").value) || 0);
          root.querySelector("#cbLiveTotal").innerHTML = `<span>Total: <strong>${fmtInr(totals.totalInr)}</strong>${totals.gstAmountInr ? ` (incl. GST)` : ""}</span><span>Balance Due: <strong>${fmtInr(Math.max(0, totals.totalInr - paid))}</strong></span>`;
        }

        function bindLine(row) {
          row.querySelector(".bl-saree").addEventListener("change", (ev) => {
            const s = getSarees().find((item) => item.id === ev.target.value);
            if (s) {
              row.querySelector(".bl-name").value = s.name;
              row.querySelector(".bl-rate").value = s.priceInr;
            }
            recalcTotal();
          });
          row.querySelector(".bl-remove").addEventListener("click", () => {
            if (container.querySelectorAll(".bill-line-row").length > 1) row.remove();
            recalcTotal();
          });
          row.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", recalcTotal));
        }

        container.querySelectorAll(".bill-line-row").forEach(bindLine);
        root.querySelector("#addBillLineBtn").addEventListener("click", () => {
          const wrap = document.createElement("div");
          wrap.innerHTML = makeLineHtml(lineCounter++);
          const row = wrap.firstElementChild;
          container.appendChild(row);
          bindLine(row);
        });
        ["#cbDiscount", "#cbDelivery", "#cbPaidUpi", "#cbPaidCash"].forEach((sel) => {
          root.querySelector(sel).addEventListener("input", recalcTotal);
          root.querySelector(sel).addEventListener("change", recalcTotal);
        });
        recalcTotal();

        root.querySelector("#createBillForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const custId = root.querySelector("#cbCustomer").value;
          const newName = root.querySelector("#cbNewName").value.trim();
          const newPhone = root.querySelector("#cbNewPhone").value.trim();
          if (!custId && (!newName || !newPhone)) return toast("Select a patron or enter name + phone.");

          const items = [];
          container.querySelectorAll(".bill-line-row").forEach((row) => {
            const sId = row.querySelector(".bl-saree").value;
            const sObj = getSarees().find((x) => x.id === sId);
            const name = row.querySelector(".bl-name").value.trim() || (sObj ? sObj.name : "");
            const qty = Math.max(1, Number(row.querySelector(".bl-qty").value) || 1);
            const rate = Math.max(0, Number(row.querySelector(".bl-rate").value) || 0);
            if (name && rate > 0) {
              items.push({ sareeId: sObj ? sObj.id : "", sku: sObj ? sObj.sku : "CUSTOM", name, weave: sObj ? sObj.weave : "Custom", qty, rateInr: rate });
            }
          });
          if (!items.length) return toast("Add at least one item with a valid rate.");

          const paidUpi = Math.max(0, Number(root.querySelector("#cbPaidUpi").value) || 0);
          const paidCash = Math.max(0, Number(root.querySelector("#cbPaidCash").value) || 0);
          const initialMode = paidUpi > 0 && paidCash > 0 ? "UPI+Cash" : paidUpi > 0 ? "UPI" : paidCash > 0 ? "Cash" : "Credit";

          const { order } = store.createBillAndOrder({
            customer: custId ? { id: custId } : { name: newName, phone: newPhone },
            channel: root.querySelector("#cbChannel").value,
            items,
            deliveryMethod: root.querySelector("#cbDelivery").value,
            discountInr: Number(root.querySelector("#cbDiscount").value) || 0,
            initialPaidInr: paidUpi,
            paymentMode: paidUpi > 0 ? "UPI" : initialMode,
            dueDate: root.querySelector("#cbDue").value,
            notes: root.querySelector("#cbNotes").value.trim(),
          });

          if (paidCash > 0) {
            store.recordPayment({
              customerId: order.customerId,
              orderId: order.id,
              amountInr: paidCash,
              mode: "Cash",
              memo: `Split cash payment against ${order.billNo}`,
            });
          }

          items.forEach((it) => {
            if (it.sareeId && ui.helpers) ui.helpers.deductSareeStock(it.sareeId, it.qty, `Bill ${order.billNo}`);
          });
          if (prefill.reqId) store.updateRequirementStatus(prefill.reqId, "CONVERTED");

          closeBizModal();
          syncAfterMutation();
          toast(`Bill ${order.billNo} (${items.length} item${items.length > 1 ? "s" : ""}) created!`);
        });
      }
    );
  }

  function openApprovalHoldModal() {
    const store = global.PSMStore;
    const sarees = getSarees().filter((s) => Number(s.stock) > 0 && s.status !== "Draft");
    openBizModal(
      "Place Saree On Approval / Family Hold",
      `<form id="holdForm" class="auth-form">
        <select id="hdSaree" required>
          ${sarees.map((s) => `<option value="${esc(s.id)}">${esc(s.sku)} — ${esc(s.name)} (Stock: ${s.stock})</option>`).join("")}
        </select>
        <input id="hdName" type="text" placeholder="Patron Name *" required />
        <input id="hdPhone" type="tel" placeholder="WhatsApp / Mobile *" required />
        <input id="hdDue" type="date" value="${store.isoDaysOffset(2)}" required />
        <input id="hdNotes" type="text" placeholder="Note (e.g., 2-hour hold or home approval)" />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Record Hold &amp; Reserve</button>
      </form>`,
      (root) => {
        root.querySelector("#holdForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const s = getSarees().find((x) => x.id === root.querySelector("#hdSaree").value);
          if (!s) return;
          store.createApprovalHold({
            sareeId: s.id,
            sku: s.sku,
            sareeName: s.name,
            customerName: root.querySelector("#hdName").value,
            customerPhone: root.querySelector("#hdPhone").value,
            returnDueDate: root.querySelector("#hdDue").value,
            notes: root.querySelector("#hdNotes").value,
          });
          if (ui.helpers) ui.helpers.deductSareeStock(s.id, 1, `On Approval / Hold: ${root.querySelector("#hdName").value.trim()}`);
          closeBizModal();
          syncAfterMutation();
          toast(`${s.sku} placed on hold — stock reserved.`);
        });
      }
    );
  }

  function openReturnCreditModal(customerId) {
    const cust = global.PSMStore.db.customers.find((c) => c.id === customerId);
    if (!cust) return;
    const sarees = getSarees();
    openBizModal(
      `Return / Exchange Credit — ${cust.name}`,
      `<form id="retCreditForm" class="auth-form">
        <input id="rcAmt" type="number" min="1" placeholder="Credit Amount (₹) *" required />
        <select id="rcSaree">
          <option value="">-- Optional: Restock Returned Saree --</option>
          ${sarees.map((s) => `<option value="${esc(s.id)}">${esc(s.sku)} — ${esc(s.name)}</option>`).join("")}
        </select>
        <input id="rcMemo" type="text" placeholder="Reason (e.g., exchanged for Emerald Kanchipuram)" required />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Post Return Credit to Khata</button>
      </form>`,
      (root) => {
        root.querySelector("#retCreditForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const restockId = root.querySelector("#rcSaree").value;
          global.PSMStore.recordReturnCredit({
            customerId,
            amountInr: Number(root.querySelector("#rcAmt").value),
            memo: root.querySelector("#rcMemo").value,
            restockSareeId: restockId,
          });
          if (restockId && ui.helpers) ui.helpers.deductSareeStock(restockId, -1, `Returned by ${cust.name}`);
          closeBizModal();
          syncAfterMutation();
          toast("Return credit posted to khata");
        });
      }
    );
  }

  function renderWeaversTab() {
    const el = document.getElementById("studioWeaversTab");
    if (!el) return;
    const rows = global.PSMStore.getAllWeaverBalances ? global.PSMStore.getAllWeaverBalances() : [];
    const totalPayable = rows.reduce((s, r) => s + r.balance.payable, 0);
    el.innerHTML = `
      <div class="panel-topbar">
        <div>
          <h2>Weavers &amp; Wholesalers Payable Ledger</h2>
          <p class="muted-note">Track credit purchases from weaving clusters, advances paid, and pending amounts we owe (Demo Data).</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm zari-shimmer" id="addWeaverEntryBtn">+ Record Purchase / Payment</button>
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(2,1fr); max-width:540px;">
        <div class="kpi-card kpi-highlight"><span class="kpi-label">Total Payable to Weavers</span><strong class="kpi-value">${fmtInr(totalPayable)}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Active Weaving Clusters</span><strong class="kpi-value">${rows.length}</strong></div>
      </div>
      <div class="biz-list">
        ${rows
          .map(
            ({ supplier, balance }) => `
            <article class="biz-order-card">
              <div class="biz-order-head">
                <div>
                  <span class="demo-badge">${esc(supplier.cluster || "Weaver")}</span>
                  <h3>${esc(supplier.name)}</h3>
                  <small class="muted-note">${esc(supplier.phone || "")} • Purchased: ${fmtInr(balance.purchased)} • Paid: ${fmtInr(balance.paid)}</small>
                </div>
                <div class="biz-order-amt">
                  <strong>${fmtInr(balance.payable)}</strong>
                  <small>${balance.payable > 0 ? "We Owe" : "Settled"}</small>
                </div>
              </div>
              <div class="biz-btn-row" style="margin-top:0.65rem;">
                <button type="button" class="btn btn-outline btn-xs" data-weaver-pay="${esc(supplier.id)}">Record Payment</button>
                <button type="button" class="btn btn-outline btn-xs" data-weaver-buy="${esc(supplier.id)}">Record Purchase</button>
              </div>
            </article>`
          )
          .join("")}
      </div>
    `;
  }

  function openWeaverEntryModal(supplierId = "", defaultType = "PURCHASE") {
    const sups = global.PSMStore.db.suppliers;
    openBizModal(
      defaultType === "PAYMENT" ? "Record Payment to Weaver" : "Record Purchase from Weaver",
      `<form id="weaverEntryForm" class="auth-form">
        <select id="weSup">${sups.map((s) => `<option value="${esc(s.id)}" ${s.id === supplierId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
        <select id="weType">
          <option value="PURCHASE" ${defaultType === "PURCHASE" ? "selected" : ""}>Purchase Bill (We Owe +)</option>
          <option value="PAYMENT" ${defaultType === "PAYMENT" ? "selected" : ""}>Payment / Advance Paid (−)</option>
          <option value="RETURN">Return to Weaver (−)</option>
        </select>
        <input id="weAmt" type="number" min="1" placeholder="Amount (₹) *" required />
        <input id="weRef" type="text" placeholder="Invoice / UTR Ref" />
        <input id="weMemo" type="text" placeholder="Details (e.g., 3 Kanchipuram bridal pieces)" required />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Save Weaver Entry</button>
      </form>`,
      (root) => {
        root.querySelector("#weaverEntryForm").addEventListener("submit", (e) => {
          e.preventDefault();
          global.PSMStore.recordWeaverEntry({
            supplierId: root.querySelector("#weSup").value,
            type: root.querySelector("#weType").value,
            amountInr: Number(root.querySelector("#weAmt").value),
            refId: root.querySelector("#weRef").value,
            memo: root.querySelector("#weMemo").value,
          });
          closeBizModal();
          syncAfterMutation();
          toast("Weaver ledger updated");
        });
      }
    );
  }

  function openPromoPostModal(saree) {
    const hasOrigin = window.location.origin && window.location.origin !== "null";
    const link = hasOrigin ? `${window.location.origin}${window.location.pathname}#saree-${encodeURIComponent(saree.id)}` : "";
    const caption = `NEW CURATION • PADMAJA SAREE MANDIR\n${saree.name}\n${saree.weave} | ${saree.colorFamily || "Pure Silk"} | ${saree.drapeWeight || "Heritage Drape"}\n${fmtInr(saree.priceInr)}${saree.stock === 1 ? " • Only 1 Hand-Picked Piece" : ""}\n${link ? `View & Book Video Drape: ${link}` : "Reply on WhatsApp for live video drape."}`;
    openBizModal(
      "WhatsApp Status / Broadcast Post",
      `<div class="auth-form">
        <label style="font-size:0.84rem; font-weight:700;">Ready-to-share caption</label>
        <textarea id="promoCaptionBox" rows="6" readonly>${esc(caption)}</textarea>
        <div class="biz-btn-row">
          <button type="button" class="btn btn-primary btn-sm zari-shimmer" id="copyPromoBtn">Copy Caption</button>
          <button type="button" class="btn btn-outline btn-sm" id="waPromoBtn">Open in WhatsApp</button>
        </div>
      </div>`,
      (root) => {
        root.querySelector("#copyPromoBtn").addEventListener("click", () => {
          if (navigator.clipboard) navigator.clipboard.writeText(caption).then(() => toast("Caption copied!"));
          else toast("Select and copy the caption above.");
        });
        root.querySelector("#waPromoBtn").addEventListener("click", () => wa(caption));
      }
    );
  }

  function openCustomerQrModal(customerId) {
    const cust = global.PSMStore.db.customers.find((c) => c.id === customerId);
    if (!cust) return;
    const bal = global.PSMStore.getCustomerBalance(customerId);
    const upiUri = global.PSMQR.buildUpiUri({
      vpa: global.PSMStore.db.settings.upiId,
      payeeName: global.PSMStore.db.settings.upiPayeeName,
      amountInr: bal.pendingDue,
      note: `Pending Due ${cust.name}`,
      ref: cust.id,
    });
    openBizModal(
      `UPI QR — ${cust.name}`,
      `<div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:0.75rem;">
        <div class="qr-box">${global.PSMQR.renderQrSvg(upiUri, { size: 220, label: `UPI QR for ${fmtInr(bal.pendingDue)}` })}</div>
        <strong style="font-family:var(--font-display); font-size:1.8rem;">${fmtInr(bal.pendingDue)}</strong>
        <p class="muted-note">UPI ID: <code>${esc(global.PSMStore.db.settings.upiId)}</code></p>
        <div class="biz-btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-outline btn-sm" data-copy-text="${esc(global.PSMStore.db.settings.upiId)}">Copy UPI ID</button>
          <a href="${esc(upiUri)}" class="btn btn-primary btn-sm">Open UPI App</a>
          <button type="button" class="btn btn-outline btn-sm" id="modalQrDlBtn">Download PNG</button>
        </div>
      </div>`,
      (root) => {
        root.querySelector("#modalQrDlBtn").addEventListener("click", () => {
          global.PSMQR.downloadQrPng(upiUri, `padmaja-due-${cust.id}.png`);
        });
      }
    );
  }

  function openStockLogModal(sareeId = "") {
    const logs = global.PSMStore.db.stockLogs.filter((l) => !sareeId || l.sareeId === sareeId);
    openBizModal(
      sareeId ? `Stock Movement Log (${sareeId})` : "All Stock Movement Logs",
      `<div class="table-wrap"><table class="ledger-table">
        <thead><tr><th>Date</th><th>SKU</th><th>Change</th><th>Reason</th></tr></thead>
        <tbody>${
          logs.length === 0
            ? `<tr><td colspan="4" class="muted-note">No stock logs recorded yet.</td></tr>`
            : logs.map((l) => `<tr><td>${esc(String(l.createdAt).slice(0, 10))}</td><td>${esc(l.sku)}</td><td><strong>${l.delta > 0 ? `+${l.delta}` : l.delta}</strong></td><td>${esc(l.reason)}</td></tr>`).join("")
        }</tbody>
      </table></div>`
    );
  }

  // ========================================================================
  // PRINTABLE BILL, STATEMENT & SAREE TAG
  // ========================================================================
  function runPrint(html) {
    const sheet = document.getElementById("printSheet");
    if (!sheet) return;
    sheet.innerHTML = html;
    sheet.hidden = false;
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        sheet.hidden = true;
        sheet.innerHTML = "";
      }, 300);
    }, 80);
  }

  function printBill(orderId) {
    const store = global.PSMStore;
    const o = store.db.orders.find((x) => x.id === orderId);
    if (!o) return;
    const s = store.db.settings;
    const due = Math.max(0, o.totalInr - o.paidInr);
    const qrFg = s.highContrastQrPrint ? "#000000" : "#6E0D19";
    const qrBg = s.highContrastQrPrint ? "#FFFFFF" : "#FAF6F0";
    const upiUri = global.PSMQR.buildUpiUri({ vpa: s.upiId, payeeName: s.upiPayeeName, amountInr: due > 0 ? due : o.totalInr, note: o.billNo, ref: o.billNo });

    runPrint(`
      <div class="print-doc">
        <div class="print-head">
          <div>
            <h1>${esc(s.storeName)}</h1>
            <p>${esc(s.tagline)}</p>
            <p>${esc(s.studioAddress)} • WhatsApp: ${esc(s.displayPhone)}</p>
            ${s.gstEnabled && s.gstin ? `<p><strong>GSTIN:</strong> ${esc(s.gstin)} • <strong>HSN:</strong> ${esc(s.defaultHsn)}</p>` : ""}
          </div>
          <div style="text-align:right;">
            <h2>${s.gstEnabled ? "TAX INVOICE" : "BOUTIQUE BILL"}</h2>
            <p><strong>Bill No:</strong> ${esc(o.billNo)}</p>
            <p><strong>Date:</strong> ${esc(String(o.createdAt).slice(0, 10))}</p>
            <p><strong>Due Date:</strong> ${esc(o.dueDate || "—")}</p>
          </div>
        </div>
        <div class="print-meta">
          <strong>Billed To:</strong> ${esc(o.customerName)} • ${esc(o.customerPhone)}<br/>
          ${esc(o.address || "")}
        </div>
        <table class="print-table">
          <thead><tr><th>#</th><th>Description</th><th>SKU</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            ${o.items.map((i, idx) => `<tr><td>${idx + 1}</td><td>${esc(i.name)}</td><td>${esc(i.sku)}</td><td>${i.qty}</td><td>${fmtInr(i.rateInr)}</td><td>${fmtInr(i.rateInr * i.qty)}</td></tr>`).join("")}
          </tbody>
        </table>
        <div class="print-footer-grid">
          <div>
            ${
              due > 0
                ? `<p><strong>Scan to pay balance (${fmtInr(due)}):</strong></p>
                   ${global.PSMQR.renderQrSvg(upiUri, { size: 120, fg: qrFg, bg: qrBg, label: "Bill UPI QR" })}
                   <p style="font-size:11px;">UPI: ${esc(s.upiId)}</p>`
                : `<p><strong>PAID IN FULL</strong> — Thank you for your patronage!</p>`
            }
            <p style="font-size:11px; margin-top:8px;">${esc(s.bankDetails)}</p>
          </div>
          <div class="print-totals">
            <div><span>Subtotal</span><span>${fmtInr(o.subtotalInr)}</span></div>
            ${o.discountInr ? `<div><span>Discount</span><span>−${fmtInr(o.discountInr)}</span></div>` : ""}
            ${o.addonsFeeInr ? `<div><span>Finishing Add-ons</span><span>${fmtInr(o.addonsFeeInr)}</span></div>` : ""}
            ${o.deliveryFeeInr ? `<div><span>Delivery</span><span>${fmtInr(o.deliveryFeeInr)}</span></div>` : ""}
            ${o.gstAmountInr ? `<div><span>GST (${s.gstRatePct}%)</span><span>${fmtInr(o.gstAmountInr)}</span></div>` : ""}
            <div class="print-grand"><span>Grand Total</span><strong>${fmtInr(o.totalInr)}</strong></div>
            <div><span>Paid</span><span>${fmtInr(o.paidInr)}</span></div>
            <div class="print-grand"><span>Balance Due</span><strong>${fmtInr(due)}</strong></div>
          </div>
        </div>
        <p class="print-care">Silk Care: Dry clean only. Wrap in unbleached muslin cloth and refold every 3 months to protect pure zari.</p>
      </div>
    `);
  }

  function printCustomerStatement(customerId) {
    const store = global.PSMStore;
    const cust = store.db.customers.find((c) => c.id === customerId);
    if (!cust) return;
    const bal = store.getCustomerBalance(customerId);
    const s = store.db.settings;
    runPrint(`
      <div class="print-doc">
        <div class="print-head">
          <div><h1>${esc(s.storeName)}</h1><p>Customer Ledger Statement (Khata)</p></div>
          <div style="text-align:right;"><h2>STATEMENT</h2><p>Date: ${store.todayStr()}</p></div>
        </div>
        <div class="print-meta"><strong>Patron:</strong> ${esc(cust.name)} • ${esc(cust.phone)} • ${esc(cust.cityCountry)}</div>
        <table class="print-table">
          <thead><tr><th>Date</th><th>Type</th><th>Particulars</th><th>Debit (+)</th><th>Credit (−)</th><th>Balance</th></tr></thead>
          <tbody>
            ${bal.rows.map((r) => `<tr><td>${esc(r.date)}</td><td>${esc(r.type)}</td><td>${esc(r.memo)}</td><td>${r.direction === "DEBIT" ? fmtInr(r.amountInr) : ""}</td><td>${r.direction === "CREDIT" ? fmtInr(r.amountInr) : ""}</td><td>${fmtInr(r.runningBalanceInr)}</td></tr>`).join("")}
          </tbody>
        </table>
        <div class="print-totals" style="margin-left:auto; max-width:260px;">
          <div><span>Total Billed</span><span>${fmtInr(bal.totalBilled)}</span></div>
          <div><span>Total Paid</span><span>${fmtInr(bal.totalPaid)}</span></div>
          <div class="print-grand"><span>Closing Balance Due</span><strong>${fmtInr(bal.pendingDue)}</strong></div>
        </div>
      </div>
    `);
  }

  function printSareeTag(saree) {
    const hasPublic = window.location.origin && window.location.origin !== "null";
    const url = hasPublic ? `${window.location.origin}${window.location.pathname}#saree-${encodeURIComponent(saree.id)}` : `SKU:${saree.sku}`;
    const s = global.PSMStore.db.settings;
    runPrint(`
      <div class="print-tag">
        <div style="font-weight:700; letter-spacing:0.12em;">PADMAJA SAREE MANDIR</div>
        <div style="margin:8px 0;">${global.PSMQR.renderQrSvg(url, { size: 120, fg: s.highContrastQrPrint ? "#000000" : "#6E0D19", bg: "#FFFFFF", label: `Tag QR ${saree.sku}` })}</div>
        <strong>${esc(saree.name)}</strong>
        <div>${esc(saree.weave)} • ${esc(saree.region)}</div>
        <div>SKU: ${esc(saree.sku)}</div>
        <div style="font-size:18px; font-weight:700; margin-top:4px;">${fmtInr(saree.priceInr)}</div>
      </div>
    `);
  }

  // ========================================================================
  // STOREFRONT HELPERS: UPI QR, POLICIES, TRACK ORDER, CUSTOM REQUIREMENTS
  // ========================================================================
  function renderCheckoutUpiPanel(amountInr, refLabel = "PSM-ORDER") {
    const s = global.PSMStore.db.settings;
    const upiUri = global.PSMQR.buildUpiUri({
      vpa: s.upiId,
      payeeName: s.upiPayeeName,
      amountInr,
      note: `${s.storeName} ${refLabel}`,
      ref: refLabel,
    });
    return `
      <div class="upi-checkout-card">
        <div class="qr-box qr-box-center">${global.PSMQR.renderQrSvg(upiUri, { size: 168, label: `Scan to pay ${fmtInr(amountInr)} via UPI` })}</div>
        <strong class="upi-amount-label">Scan &amp; Pay Exactly ${fmtInr(amountInr)}</strong>
        <small class="muted-note">GPay • PhonePe • Paytm • BHIM</small>
        <div class="biz-btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-outline btn-xs" data-copy-text="${esc(s.upiId)}">Copy ${esc(s.upiId)}</button>
          <a href="${esc(upiUri)}" class="btn btn-outline btn-xs">Open UPI App</a>
        </div>
        <input type="text" id="checkoutUtrInput" placeholder="Enter 12-digit UPI UTR Ref (optional for demo verification)" />
        <small>After paying, click Complete Order — Padmaja receives an alert to verify your UTR before dispatch.</small>
      </div>
    `;
  }

  const POLICIES = {
    shipping: {
      title: "Shipping & International Delivery",
      body: `<p><strong>Home Studio Pickup:</strong> Free by appointment.</p><p><strong>Local Express Delivery:</strong> Same or next day within city limits.</p><p><strong>Pan-India Insured Courier:</strong> Blue Dart / Delhivery (3–5 business days), complimentary above the configured threshold.</p><p><strong>Worldwide DHL / FedEx:</strong> 5–8 business days to USA, UK, Australia, Canada, and UAE. Local import duties (if applicable) are payable directly to the courier.</p>`,
    },
    care: {
      title: "Silk Authenticity & Care Guide",
      body: `<p>Every saree is hand-picked from traditional weaving clusters and checked personally for silk ply, border alignment, and zari tone.</p><p><strong>Care:</strong> Dry clean only. Store wrapped in unbleached muslin cloth, away from direct perfume spray, and refold every 3 months so zari bends do not weaken.</p>`,
    },
    returns: {
      title: "Returns & Exchange Policy",
      body: `<p>Because these are single-piece handloom heirlooms, please inspect the drape closely during a complimentary WhatsApp Video Drape before purchase.</p><p>In the rare event of transit damage or weave defect, notify us within 48 hours of delivery with an unboxing video for an exchange or full refund. Custom-stitched blouses and fall/pico orders are non-returnable.</p>`,
    },
    privacy: {
      title: "Privacy & Demo Mode Notice",
      body: `<p>This live GitHub Pages storefront runs in <strong>Demo Mode</strong>. All demo customer ledger accounts, bills, UPI IDs, and phone numbers are synthetic placeholders stored only in your browser’s <code>localStorage</code>.</p><p>Do not enter real card numbers or sensitive personal data until the private production backend (Phase 2) is connected.</p>`,
    },
  };

  function openPolicyModal(key) {
    const p = POLICIES[key];
    if (!p) return;
    openBizModal(p.title, `<div class="policy-copy">${p.body}</div>`);
  }

  function openTrackOrderModal() {
    openBizModal(
      "Track Your Order",
      `<form id="trackOrderForm" class="auth-form">
        <input id="trkRef" type="text" placeholder="Bill / Order Ref (e.g., PSM-B-2026-002) *" required />
        <input id="trkPhone" type="tel" placeholder="Phone Number Used *" required />
        <button type="submit" class="btn btn-primary zari-shimmer full-width">Track Order Status</button>
      </form>
      <div id="trackOrderResult" style="margin-top:1rem;"></div>`,
      (root) => {
        root.querySelector("#trackOrderForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const ref = root.querySelector("#trkRef").value.trim().toLowerCase();
          const ph = root.querySelector("#trkPhone").value.replace(/\D/g, "").slice(-10);
          const match = global.PSMStore.db.orders.find(
            (o) =>
              (o.billNo.toLowerCase() === ref || o.id.toLowerCase() === ref) &&
              String(o.customerPhone).replace(/\D/g, "").slice(-10) === ph
          );
          const out = root.querySelector("#trackOrderResult");
          if (!match) {
            out.innerHTML = `<p class="muted-note">No matching order found. Demo example: <code>PSM-B-2026-002</code> / <code>9000011003</code>.</p>`;
            return;
          }
          const due = Math.max(0, match.totalInr - match.paidInr);
          const stages = ["CONFIRMED", "FINISHING", "PACKED", "SHIPPED", "DELIVERED"];
          const currentIdx = stages.indexOf(match.status);
          out.innerHTML = `
            <div class="confirm-card">
              <span class="demo-badge">${esc(match.billNo)} • ${esc(match.status.replace("_", " "))}</span>
              <strong>${esc(match.customerName)}</strong>
              <p class="muted-note">${match.trackingCode ? `Tracking: ${esc(match.trackingCode)}` : "Tracking code will appear once dispatched."}</p>
              <div class="track-steps">
                ${stages.map((st, idx) => `<span class="track-step ${currentIdx >= idx ? "done" : ""}">${esc(st)}</span>`).join("")}
              </div>
              <div class="summary-row"><span>Total</span><strong>${fmtMoney(match.totalInr)}</strong></div>
              <div class="summary-row"><span>Paid</span><span>${fmtMoney(match.paidInr)}</span></div>
              <div class="summary-row summary-total"><span>Balance Due</span><strong>${fmtMoney(due)}</strong></div>
              ${due > 0 ? `<div style="margin-top:0.5rem;">${renderCheckoutUpiPanel(due, match.billNo)}</div>` : ""}
            </div>
          `;
        });
      }
    );
  }

  function refreshOpenTab() {
    if (!document.getElementById("studioOverviewTab")?.hidden) renderOverviewTab();
    if (!document.getElementById("studioOrdersTab")?.hidden) renderOrdersTab();
    if (!document.getElementById("studioCustomersTab")?.hidden) renderCustomersTab();
    if (!document.getElementById("studioDuesTab")?.hidden) renderDuesTab();
    if (!document.getElementById("studioWeaversTab")?.hidden) renderWeaversTab();
    if (!document.getElementById("studioRequirementsTab")?.hidden) renderRequirementsTab();
    if (!document.getElementById("studioAnalyticsTab")?.hidden) renderAnalyticsTab();
    if (!document.getElementById("studioSettingsTab")?.hidden) renderSettingsTab();
  }

  function bindGlobalEvents() {
    document.getElementById("closeBizModalBtn")?.addEventListener("click", closeBizModal);
    bizBackdrop()?.addEventListener("click", closeBizModal);
    document.getElementById("openAlertsBtn")?.addEventListener("click", openAlertsDrawer);
    document.getElementById("closeAlertsBtn")?.addEventListener("click", closeAlertsDrawer);
    document.getElementById("alertsBackdrop")?.addEventListener("click", closeAlertsDrawer);
    document.getElementById("markAlertsReadBtn")?.addEventListener("click", () => {
      global.PSMStore.markAllAlertsRead();
      updateAlertsBadge();
      renderAlertsDrawer();
    });

    // Global delegated click handlers for business UI & copy buttons
    document.addEventListener("click", (e) => {
      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        const text = copyBtn.dataset.copyText;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => toast(`Copied "${text}"`)).catch(() => toast(`UPI ID: ${text}`));
        } else {
          toast(`UPI ID: ${text}`);
        }
        return;
      }

      const policyLink = e.target.closest("[data-policy]");
      if (policyLink) {
        e.preventDefault();
        openPolicyModal(policyLink.dataset.policy);
        return;
      }

      const trackTrigger = e.target.closest("[data-open-track]");
      if (trackTrigger) {
        e.preventDefault();
        openTrackOrderModal();
        return;
      }

      const alertGo = e.target.closest("[data-alert-go]");
      if (alertGo) {
        closeAlertsDrawer();
        if (ui.helpers) ui.helpers.switchStudioTab(alertGo.dataset.alertGo);
        return;
      }

      // Overview tab actions
      const ovTab = e.target.closest("[data-ov-tab]");
      if (ovTab && ui.helpers) return ui.helpers.switchStudioTab(ovTab.dataset.ovTab);
      const ovAct = e.target.closest("[data-ov-act]");
      if (ovAct) {
        const act = ovAct.dataset.ovAct;
        if (act === "bill") openCreateBillModal();
        if (act === "hold") openApprovalHoldModal();
        if (act === "payment") {
          const firstDue = global.PSMStore.getPendingDuesList()[0];
          if (firstDue) openRecordPaymentModal(firstDue.customer.id);
          else if (global.PSMStore.db.customers[0]) openRecordPaymentModal(global.PSMStore.db.customers[0].id);
        }
        if (act === "backup") {
          global.PSMStore.exportFullBackupJSON(getSarees());
          toast("JSON backup exported");
        }
        return;
      }
      const ovVerify = e.target.closest("[data-ov-verify]");
      if (ovVerify) {
        global.PSMStore.verifyPayment(ovVerify.dataset.ovVerify, true);
        syncAfterMutation();
        toast("UPI payment verified & posted to ledger!");
        return;
      }

      // Orders tab actions
      if (e.target.id === "ordersNewBillBtn") return openCreateBillModal();
      const approveBtn = e.target.closest("[data-pay-approve]");
      if (approveBtn) {
        global.PSMStore.verifyPayment(approveBtn.dataset.payApprove, true);
        syncAfterMutation();
        toast("Payment verified & credited to customer ledger!");
        return;
      }
      const rejectBtn = e.target.closest("[data-pay-reject]");
      if (rejectBtn) {
        global.PSMStore.verifyPayment(rejectBtn.dataset.payReject, false);
        syncAfterMutation();
        toast("Payment marked rejected");
        return;
      }
      const ordSave = e.target.closest("[data-ord-save]");
      if (ordSave) {
        const id = ordSave.dataset.ordSave;
        const st = document.querySelector(`[data-ord-status="${CSS.escape(id)}"]`)?.value || "CONFIRMED";
        const tr = document.querySelector(`[data-ord-track="${CSS.escape(id)}"]`)?.value || "";
        global.PSMStore.updateOrderStatus(id, st, tr);
        syncAfterMutation();
        toast("Order status & tracking updated");
        return;
      }
      const ordPay = e.target.closest("[data-ord-pay]");
      if (ordPay) {
        const o = global.PSMStore.db.orders.find((x) => x.id === ordPay.dataset.ordPay);
        if (o) openRecordPaymentModal(o.customerId, o.id);
        return;
      }
      const ordPrint = e.target.closest("[data-ord-print]");
      if (ordPrint) return printBill(ordPrint.dataset.ordPrint);
      const ordWa = e.target.closest("[data-ord-wa]");
      if (ordWa) {
        const o = global.PSMStore.db.orders.find((x) => x.id === ordWa.dataset.ordWa);
        if (o) {
          wa(
            `Namaste ${o.customerName}! Update for your Padmaja Saree Mandir order ${o.billNo}:\n• Status: ${o.status.replace("_", " ")}\n• Tracking: ${o.trackingCode || "Preparing dispatch"}\n• Balance Due: ${fmtInr(Math.max(0, o.totalInr - o.paidInr))}`,
            o.customerPhone
          );
        }
        return;
      }

      const appReturn = e.target.closest("[data-app-return]");
      if (appReturn) {
        const rec = global.PSMStore.markApprovalReturned(appReturn.dataset.appReturn);
        if (rec && ui.helpers) ui.helpers.deductSareeStock(rec.sareeId, -1, `Returned from hold (${rec.customerName})`);
        syncAfterMutation();
        toast("Saree returned to live stock");
        return;
      }

      if (e.target.id === "ledgerReturnBtn") return openReturnCreditModal(ui.selectedCustomerId);
      if (e.target.id === "addWeaverEntryBtn") return openWeaverEntryModal("", "PURCHASE");
      const wPay = e.target.closest("[data-weaver-pay]");
      if (wPay) return openWeaverEntryModal(wPay.dataset.weaverPay, "PAYMENT");
      const wBuy = e.target.closest("[data-weaver-buy]");
      if (wBuy) return openWeaverEntryModal(wBuy.dataset.weaverBuy, "PURCHASE");

      // Customers & Ledger tab actions
      if (e.target.id === "custAddBtn") return openAddCustomerModal();
      if (e.target.id === "custNewBillBtn") return openCreateBillModal();
      if (e.target.id === "custBackBtn") {
        ui.selectedCustomerId = "";
        return renderCustomersTab();
      }
      const openCust = e.target.closest("[data-cust-open]");
      if (openCust) {
        ui.selectedCustomerId = openCust.dataset.custOpen;
        return renderCustomersTab();
      }
      if (e.target.id === "ledgerOpeningBtn") return openOpeningBalanceModal(ui.selectedCustomerId);
      if (e.target.id === "ledgerBillBtn") return openCreateBillModal({ customerId: ui.selectedCustomerId });
      if (e.target.id === "ledgerPayBtn") return openRecordPaymentModal(ui.selectedCustomerId);
      if (e.target.id === "ledgerPrintBtn") return printCustomerStatement(ui.selectedCustomerId);
      if (e.target.id === "ledgerWaBtn") {
        const c = global.PSMStore.db.customers.find((x) => x.id === ui.selectedCustomerId);
        if (c) wa(buildReminderMessage(c, global.PSMStore.getCustomerBalance(c.id), "gentle"), c.phone);
        return;
      }

      // Pending Dues actions
      const dueWa = e.target.closest("[data-due-wa]");
      if (dueWa) {
        const c = global.PSMStore.db.customers.find((x) => x.id === dueWa.dataset.dueWa);
        if (c) {
          c.lastRemindedAt = new Date().toISOString();
          global.PSMStore.saveKey("customers");
          renderDuesTab();
          wa(buildReminderMessage(c, global.PSMStore.getCustomerBalance(c.id), ui.duesTone), c.phone);
        }
        return;
      }
      const dueQr = e.target.closest("[data-due-qr]");
      if (dueQr) return openCustomerQrModal(dueQr.dataset.dueQr);
      const duePay = e.target.closest("[data-due-pay]");
      if (duePay) return openRecordPaymentModal(duePay.dataset.duePay);
      const dueKhata = e.target.closest("[data-due-khata]");
      if (dueKhata && ui.helpers) {
        ui.selectedCustomerId = dueKhata.dataset.dueKhata;
        return ui.helpers.switchStudioTab("customers");
      }

      // Requirements actions
      if (e.target.id === "addReqManualBtn") {
        openBizModal(
          "Add Customer Sourcing Request",
          `<form id="manualReqForm" class="auth-form">
            <input id="mrName" type="text" placeholder="Patron Name *" required />
            <input id="mrPhone" type="tel" placeholder="WhatsApp / Mobile *" required />
            <input id="mrWeave" type="text" placeholder="Preferred Weave (e.g., Kanchipuram)" />
            <input id="mrColor" type="text" placeholder="Color / Border Notes" />
            <input id="mrBudget" type="number" min="0" placeholder="Max Budget (₹)" />
            <input id="mrOcc" type="text" placeholder="Occasion" />
            <input id="mrDate" type="date" />
            <textarea id="mrNotes" rows="2" placeholder="Additional notes"></textarea>
            <button type="submit" class="btn btn-primary zari-shimmer full-width">Save Request</button>
          </form>`,
          (root) => {
            root.querySelector("#manualReqForm").addEventListener("submit", (ev) => {
              ev.preventDefault();
              global.PSMStore.addRequirement({
                name: root.querySelector("#mrName").value,
                phone: root.querySelector("#mrPhone").value,
                weavePref: root.querySelector("#mrWeave").value || "Any",
                colorPref: root.querySelector("#mrColor").value,
                budgetMaxInr: Number(root.querySelector("#mrBudget").value) || 0,
                occasion: root.querySelector("#mrOcc").value,
                eventDate: root.querySelector("#mrDate").value,
                notes: root.querySelector("#mrNotes").value,
              });
              closeBizModal();
              syncAfterMutation();
              toast("Sourcing request added");
            });
          }
        );
        return;
      }
      const reqWa = e.target.closest("[data-req-wa]");
      if (reqWa) {
        const r = global.PSMStore.db.requirements.find((x) => x.id === reqWa.dataset.reqWa);
        if (r) wa(`Namaste ${r.name}! Regarding your custom ${r.weavePref} saree request (${r.occasion || "custom"}), I have curated a few options to share with you.`, r.phone);
        return;
      }
      const reqBill = e.target.closest("[data-req-bill]");
      if (reqBill) {
        const r = global.PSMStore.db.requirements.find((x) => x.id === reqBill.dataset.reqBill);
        if (r) openCreateBillModal({ reqId: r.id, customerId: r.customerId, name: r.name, phone: r.phone, customItem: `${r.weavePref} Saree (${r.colorPref || "Custom"})`, rateInr: r.budgetMaxInr || "", notes: r.notes });
        return;
      }

      // Analytics CSV exports
      if (e.target.id === "csvSalesBtn") {
        global.PSMStore.exportCSV(
          `padmaja-sales-${global.PSMStore.todayStr()}.csv`,
          ["Bill No", "Date", "Channel", "Customer", "Phone", "Status", "Payment Mode", "Total INR", "Paid INR", "Due INR", "Tracking"],
          global.PSMStore.db.orders.map((o) => [o.billNo, String(o.createdAt).slice(0, 10), o.channel, o.customerName, o.customerPhone, o.status, o.paymentMode, o.totalInr, o.paidInr, Math.max(0, o.totalInr - o.paidInr), o.trackingCode])
        );
        return toast("Sales CSV exported");
      }
      if (e.target.id === "csvDuesBtn") {
        global.PSMStore.exportCSV(
          `padmaja-pending-dues-${global.PSMStore.todayStr()}.csv`,
          ["Patron", "Phone", "City", "Aging", "Overdue Days", "Oldest Due Date", "Total Billed", "Paid", "Pending Due"],
          global.PSMStore.getPendingDuesList().map(({ customer, balance }) => [customer.name, customer.phone, customer.cityCountry, balance.agingBucket, balance.overdueDays, balance.oldestUnpaidDueDate, balance.totalBilled, balance.totalPaid, balance.pendingDue])
        );
        return toast("Pending Dues CSV exported");
      }
      if (e.target.id === "csvLedgerBtn") {
        const custMap = new Map(global.PSMStore.db.customers.map((c) => [c.id, c.name]));
        global.PSMStore.exportCSV(
          `padmaja-ledger-${global.PSMStore.todayStr()}.csv`,
          ["Date", "Patron", "Type", "Direction", "Amount INR", "Mode", "Ref", "Due Date", "Memo"],
          global.PSMStore.db.ledger.map((l) => [l.date, custMap.get(l.customerId) || l.customerId, l.type, l.direction, l.amountInr, l.mode, l.refId, l.dueDate, l.memo])
        );
        return toast("Ledger CSV exported");
      }

      // Settings Backup & Inventory CSV
      if (e.target.id === "exportBackupBtn") {
        global.PSMStore.exportFullBackupJSON(getSarees());
        return toast("Full JSON backup downloaded");
      }
      if (e.target.id === "exportInvCsvBtn") {
        global.PSMStore.exportCSV(
          `padmaja-inventory-${global.PSMStore.todayStr()}.csv`,
          ["SKU", "Name", "Weave", "Region", "Occasion", "Cost INR", "Price INR", "Stock", "Status"],
          getSarees().map((s) => [s.sku, s.name, s.weave, s.region, s.occasion, s.costPriceInr || 0, s.priceInr, s.stock, s.status])
        );
        return toast("Inventory CSV exported");
      }
    });

    // Delegated change / input / submit handlers
    document.addEventListener("change", (e) => {
      if (e.target.id === "ordStatusFilter") {
        ui.orderStatusFilter = e.target.value;
        return renderOrdersTab();
      }
      if (e.target.id === "ordChannelFilter") {
        ui.orderChannelFilter = e.target.value;
        return renderOrdersTab();
      }
      if (e.target.id === "custFilterSelect") {
        ui.customerFilter = e.target.value;
        return renderCustomersTab();
      }
      if (e.target.id === "duesToneSelect") {
        ui.duesTone = e.target.value;
        return;
      }
      if (e.target.id === "analyticsRangeSelect") {
        ui.analyticsRangeDays = Number(e.target.value) || 0;
        return renderAnalyticsTab();
      }
      const reqSel = e.target.closest("[data-req-status]");
      if (reqSel) {
        global.PSMStore.updateRequirementStatus(reqSel.dataset.reqStatus, reqSel.value);
        toast("Requirement status updated");
        return;
      }
      if (e.target.id === "importBackupInput" && e.target.files?.[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!confirm("Restore backup and overwrite current demo business data?")) return;
            const restoredSarees = global.PSMStore.restoreBackupPayload(parsed);
            if (restoredSarees && ui.helpers) ui.helpers.replaceSarees(restoredSarees);
            syncAfterMutation();
            toast("Backup restored successfully!");
          } catch {
            toast("Invalid backup JSON file.");
          }
        };
        reader.readAsText(e.target.files[0]);
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "custSearchInput") {
        ui.customerSearch = e.target.value;
        renderCustomersTab();
      }
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id === "bizSettingsForm") {
        e.preventDefault();
        const s = global.PSMStore.db.settings;
        s.storeName = document.getElementById("setStoreName").value.trim() || s.storeName;
        s.whatsappNumber = document.getElementById("setPhone").value.replace(/\D/g, "") || s.whatsappNumber;
        s.upiId = document.getElementById("setUpiId").value.trim() || s.upiId;
        s.upiPayeeName = document.getElementById("setUpiName").value.trim() || s.upiPayeeName;
        s.studioAddress = document.getElementById("setAddress").value.trim();
        s.bankDetails = document.getElementById("setBank").value.trim();
        s.deliveryOptions.local.feeInr = Math.max(0, Number(document.getElementById("setLocalFee").value) || 0);
        s.deliveryOptions.india.feeInr = Math.max(0, Number(document.getElementById("setIndiaFee").value) || 0);
        s.deliveryOptions.india.freeAboveInr = Math.max(0, Number(document.getElementById("setFreeIndia").value) || 0);
        s.deliveryOptions.international.feeInr = Math.max(0, Number(document.getElementById("setIntlFee").value) || 0);
        s.addons.fallPico.priceInr = Math.max(0, Number(document.getElementById("setFallPico").value) || 0);
        s.addons.blouseStitch.priceInr = Math.max(0, Number(document.getElementById("setBlouse").value) || 0);
        s.addons.giftBox.priceInr = Math.max(0, Number(document.getElementById("setGift").value) || 0);
        s.gstin = document.getElementById("setGstin").value.trim();
        s.defaultHsn = document.getElementById("setHsn").value.trim() || "5007";
        s.gstRatePct = Math.max(0, Math.min(28, Number(document.getElementById("setGstRate").value) || 0));
        s.gstEnabled = document.getElementById("setGstEnabled").checked;
        s.highContrastQrPrint = document.getElementById("setHcQr").checked;
        global.PSMStore.saveKey("settings");
        syncAfterMutation();
        toast("Business settings saved!");
      }
    });

    // Storefront Custom Requirement Form
    const reqForm = document.getElementById("customRequestForm");
    if (reqForm) {
      reqForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("crName").value.trim();
        const phone = document.getElementById("crPhone").value.trim();
        if (!name || !phone) return toast("Please enter your name and WhatsApp number.");
        const req = global.PSMStore.addRequirement({
          name,
          phone,
          occasion: document.getElementById("crOccasion").value,
          weavePref: document.getElementById("crWeave").value,
          colorPref: document.getElementById("crColor").value.trim(),
          budgetMaxInr: Number(document.getElementById("crBudget").value) || 0,
          eventDate: document.getElementById("crEventDate").value,
          cityCountry: document.getElementById("crCity").value.trim(),
          notes: document.getElementById("crNotes").value.trim(),
        });
        reqForm.reset();
        updateAlertsBadge();
        toast("Request sent to Padmaja’s Studio! Opening WhatsApp...");
        wa(`Namaste Padmaja Saree Mandir! Custom Sourcing Request (${req.id}):\n• Name: ${req.name}\n• Weave: ${req.weavePref}\n• Occasion: ${req.occasion}\n• Color: ${req.colorPref || "Open"}\n• Budget: ${req.budgetMaxInr ? fmtInr(req.budgetMaxInr) : "Flexible"}\n• Event Date: ${req.eventDate || "Flexible"}\n• Notes: ${req.notes || "—"}`);
      });
    }
  }

  function searchBusinessEntities(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    global.PSMStore.db.customers
      .filter((c) => `${c.name} ${c.phone} ${c.cityCountry}`.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) => {
        const b = global.PSMStore.getCustomerBalance(c.id);
        results.push({ label: c.name, sub: `KHATA • Due ${fmtInr(b.pendingDue)}`, kind: "customer", id: c.id });
      });
    global.PSMStore.db.orders
      .filter((o) => `${o.billNo} ${o.customerName} ${o.utRef}`.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((o) => {
        results.push({ label: `${o.billNo} — ${o.customerName}`, sub: `${o.status} • ${fmtInr(o.totalInr)}`, kind: "order", id: o.id });
      });
    return results;
  }

  function openEntityFromCmd(kind, id) {
    if (!ui.helpers) return;
    if (kind === "customer") {
      ui.selectedCustomerId = id;
      ui.helpers.switchStudioTab("customers");
    } else if (kind === "order") {
      ui.helpers.switchStudioTab("orders");
    }
  }

  function init(helpers) {
    ui.helpers = helpers;
    bindGlobalEvents();
    updateAlertsBadge();
  }

  global.PSMBusiness = {
    init,
    updateAlertsBadge,
    renderOverviewTab,
    renderOrdersTab,
    renderCustomersTab,
    renderDuesTab,
    renderWeaversTab,
    renderRequirementsTab,
    renderAnalyticsTab,
    renderSettingsTab,
    renderCheckoutUpiPanel,
    openStockLogModal,
    openPromoPostModal,
    printBill,
    printSareeTag,
    openPolicyModal,
    openTrackOrderModal,
    searchBusinessEntities,
    openEntityFromCmd,
    closeBizModal,
    closeAlertsDrawer,
  };
})(typeof window !== "undefined" ? window : globalThis);
