# Padmaja Saree Mandir

A 360° luxury Indian silk saree storefront and complete **Online Saree Business OS** (Customer Khata/Ledger, Bills, Pending Dues, Dynamic UPI QR, Delivery Options, Alerts, Custom Requirements, Inventory, Sales Analytics, AI Model Pose Studio, and Print Engine)—built for Padmaja's 30-year home-based curation business (Est. 1996).

> **Demo Notice:** This live site runs in **Phase 1 Demo Mode** using `localStorage` and **100% synthetic demo data**. Never enter real customer ledgers, credit balances, bank details, or card numbers until connected to the private Phase 2 backend (`backend/supabase-schema.sql`).

## Design System — Strict 3-Color 60-30-10 Rule
| Proportion | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **60%** (Dominant) | Warm Silk Ivory | `#FAF6F0` | Page canvas, cards, editorial negative space |
| **30%** (Secondary) | Deep Royal Crimson | `#6E0D19` | Typography, hero artwork, buttons, trust bar, CTA banner |
| **10%** (Accent) | Burnished Zari Gold | `#A67C1E` | Hairline borders, zari shimmer, badges, eyebrow labels, focus rings |

- **Typography:** `Cormorant Garamond` (Display Serif) + `Plus Jakarta Sans` (Body Sans)
- **Motion:** Fluid `IntersectionObserver` silk reveals, trust bar count-up animation, zari-gold hover shimmer, hero ambient drift & subtle mouse parallax, skeleton loading transitions, and slide-out drawer animations—all respecting `prefers-reduced-motion`.

## Project Architecture (Zero-Build, GitHub Pages Ready)
- `index.html` — Storefront, Custom Sourcing form, Policies, Track Order modal, expanded 10-tab Seller Studio, Alerts drawer, and Print Sheet
- `style.css` — Strict 3-color design system + responsive tables/charts + `@media print` A4 bill/statement/tag styling
- `js/qr.js` — Zero-dependency local ISO/IEC 18004 QR generator (SVG + PNG download) & `upi://pay` deep-link builder
- `js/store.js` — Repository data layer (`localStorage`), append-only Khata ledger math, FIFO aging, totals/GST/delivery calculator, analytics engine, CSV export (formula-injection safe), and JSON backup/restore
- `js/studio-business.js` — Seller Studio business tabs, Alerts drawer, Dynamic UPI QR checkout panel, printable Bills/Statements/QR Tags, Track Order & Policy modals
- `script.js` — Storefront catalog, filters, Command Palette (`Ctrl+K`), Wishlist/Bag/Checkout integration, Inventory CRUD, and AI Model Pose Studio
- `backend/supabase-schema.sql` & `backend/README.md` — Phase 2 production Postgres schema, Row-Level Security (RLS), and serverless/cron blueprint

## Features Included
### Customer Storefront
- Editorial Hero, **Shop by Occasion** visual cards, Trust Bar, Bento grid, 12 watermark-free sample images (`images/` — **10 sarees across 6 colours**), visual **Weave Filter Strip** & labeled **Colour Swatch Filter Bar** (`Crimson`, `Emerald`, `Peacock Blue`, `Haldi Gold`, `Rani Pink`, `Ivory`), Drape Weight filter, Active Filter Chips, and Folded Weave / Draped Preview toggle
- Senior-friendly **A / A+ / A++ Text Size switcher**, **EN / తెలుగు / हिन्दी** greeting & label toggle, WCAG AA crimson contrast on small labels, generous 46–52px touch targets, **Tap-to-Zoom 2× weave inspector** & multi-photo thumbs + **2-Hour Family Hold** in Quick View, **Recently Viewed** strip, **Side-by-Side Family Compare**, **Family Shortlist** WhatsApp share, optional-email checkout with **Blouse Measurement Preference** / **Gift Note** / **Remember Address**, calm **Ask Padmaja** floating concierge, `"How Ordering Works"` strip, `"Prefer Ordering by WhatsApp / Phone?"` checkout shortcut, and Back-to-Top button
- **Command Palette (`Ctrl+K` / `⌘K`)** — searches sarees (and customers/bills when Owner Studio is unlocked via the footer **`Owner Studio Login`** link, demo PIN `1996`)
- **INR / USD** live currency toggle, shareable `#saree-<id>` deep links, Wishlist, Slide-Out Bag, FAQ, and 30-Year Story
- **Delivery & Finishing Options** — Home Studio Pickup, Local Express, Pan-India Insured Courier, International DHL/FedEx + Fall & Pico, Custom Blouse Stitching, and Heirloom Gift Box
- **Simplified Dynamic UPI QR Payments** — locally generated exact-amount `upi://pay` QR code, Copy UPI ID, mobile `Open UPI App`, and UTR verification submission (plus Card / EMI 3-6-9-12 mo / Pay Link / WhatsApp; auto-switches to international notice in USD)
- **Custom Sourcing Request** form, **Track Order** modal (demo: `PSM-B-2026-002` / `9000011003`), and **Policy modals** (Shipping, Silk Care, Returns, Privacy/Demo)

### Seller Studio (Demo PIN: `1996`)
- **Live Alerts Drawer** (unread badge): pending UPI verifications, overdue ledger dues, low stock, new orders, custom requests
- **Overview**, **Orders & Payment Verification** (UTR confirm/reject, status pipeline, tracking, WhatsApp update, Print Bill)
- **Customer Khata / Ledger Books** (append-only Debit/Credit running balance, carry-forward Opening Balance, New Offline/Phone Bill, Partial/Full Payments, printable statements, inline Due UPI QR)
- **Pending Dues & Reminders** (aging buckets `60+d`, `31–60d`, `1–30d`, `Due Soon`, `Current`, tone picker, one-tap WhatsApp reminders with daily tracking)
- **Inventory & Stock Logs** (COGS/cost price, QR Tag print, `+`/`-` stock movement log), **Requirements Board** (convert request to bill), **Sales Analytics** (pure SVG charts, time ranges, est. gross profit, slow-moving stock, CA CSV exports)
- **AI Model Pose Studio** (with Human Quality Check gate) and **Settings & Backup** (editable UPI/bank/GST/shipping/add-ons, JSON Backup/Restore, Inventory CSV Export)

## Production Go-Live Roadmap (Phase 2)
See [`backend/README.md`](backend/README.md) and [`backend/supabase-schema.sql`](backend/supabase-schema.sql) to move off demo `localStorage` onto private Supabase Postgres + RLS + Auth + Razorpay/Stripe webhooks + automated 9 AM IST due digests.
