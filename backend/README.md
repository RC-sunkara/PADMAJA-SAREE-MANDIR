# Phase 2 Production Backend Blueprint

The storefront and Seller Studio currently run in **Phase 1 Demo Mode** using `localStorage` and synthetic demo records. Before adding real customers, real pending dues, or accepting real money, complete these steps:

## 1. Keep Private Data Off Public GitHub
- Switch the GitHub repository to **Private** (or deploy via Netlify/Vercel from a private repo).
- Never commit API keys, Razorpay secrets, Supabase `service_role` keys, or real customer backups (`*.json` / `*.csv`).

## 2. Database & Authentication (Supabase)
1. Create a Supabase project and run [`supabase-schema.sql`](supabase-schema.sql) in the SQL Editor.
2. Enable **Email Magic Link** or **Phone OTP** authentication (+ MFA recommended).
3. Insert Padmaja's `auth.users.id` into `staff_roles` with role `'owner'`.
4. Swap `js/store.js` storage calls for authenticated Supabase client queries (read `public_sarees` for the storefront so `cost_price_inr` is never exposed).

## 3. Serverless Routes (Vercel / Netlify / Cloudflare Functions)
| Route | Purpose |
| :--- | :--- |
| `POST /api/create-order` | Validates live stock atomically, calculates totals/delivery/GST server-side, creates order + ledger debit + Razorpay/Stripe order. |
| `POST /api/razorpay-webhook` | Verifies HMAC signature (`X-Razorpay-Signature`), marks payment `VERIFIED` idempotently, credits `ledger_entries`, and triggers order alerts. |
| `POST /api/submit-requirement` | Rate-limited custom sourcing request endpoint creating a `requirements` row + alert. |
| `POST /api/track-order` | Returns safe order status only when both `bill_no` and matching `phone` are provided. |
| `POST /api/ai-pose` | Calls your chosen image/try-on AI provider with server-side env API keys. |
| `GET /api/cron-dues-digest` | Daily **9:00 AM IST** cron job emailing / WhatsApping Padmaja today's due & overdue list (and optionally opted-in patrons via WhatsApp Business Cloud API). |

## 4. Payments & Compliance
- **India (INR):** Razorpay (UPI Intent/QR, Cards, 3/6/9/12-month EMI, Payment Links) + automatic webhook reconciliation.
- **International (USD):** Stripe Checkout or Razorpay International Cards.
- **KYC Pages:** Finalize real studio address, GSTIN (if registered), Shipping/Returns/Privacy policy modals before gateway approval.
