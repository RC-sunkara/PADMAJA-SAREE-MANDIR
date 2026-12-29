# Phase 2 Production Backend Blueprint & Starter Kit

The storefront and Seller Studio currently run in **Phase 1 Demo Mode** using `localStorage` and synthetic demo records. All Phase 2 serverless routes are scaffolded under [`../api/`](../api/) and stay dormant until deployed with real environment variables.

## 1. Keep Private Data Off Public GitHub
- Switch the GitHub repository to **Private** before deploying Phase 2 (Vercel and Netlify deploy free from private GitHub repos).
- Never commit `.env`, API keys, Razorpay secrets, Supabase `service_role` keys, or real customer backups (`*.json` / `*.csv`).

## 2. Database & Authentication (Supabase)
1. Create a private Supabase project and run [`supabase-schema.sql`](supabase-schema.sql) in the SQL Editor.
2. Enable **Email Magic Link** or **Phone OTP** authentication (+ MFA recommended).
3. Insert Padmaja's `auth.users.id` into `staff_roles` with role `'owner'`.
4. Set `window.PSM_CONFIG_MODE = "production"` only in the live production deployment so [`js/supabase-adapter.js`](../js/supabase-adapter.js) activates cleanly.

## 3. Vercel Environment Variables & Serverless Routes
Copy variable names from [`.env.example`](../.env.example) into **Vercel → Project Settings → Environment Variables**:

| Route | File | Purpose |
| :--- | :--- | :--- |
| `POST /api/create-order` | [`api/create-order.js`](../api/create-order.js) | Validates stock & computes authoritative totals/delivery/GST server-side; creates optional Razorpay Order. |
| `POST /api/razorpay-webhook` | [`api/razorpay-webhook.js`](../api/razorpay-webhook.js) | Verifies HMAC-SHA256 `X-Razorpay-Signature` (`crypto.timingSafeEqual`), updates order & ledger idempotently. |
| `POST /api/submit-requirement` | [`api/submit-requirement.js`](../api/submit-requirement.js) | Honeypot-guarded custom sourcing inquiry endpoint + alert. |
| `POST /api/track-order` | [`api/track-order.js`](../api/track-order.js) | Public safe lookup requiring both `billNo` and matching last 10 digits of `phone`. |
| `POST /api/ai-pose` | [`api/ai-pose.js`](../api/ai-pose.js) | Admin JWT-protected AI provider proxy keeping keys off browser code. |
| `GET /api/cron-dues-digest` | [`api/cron-dues-digest.js`](../api/cron-dues-digest.js) | Daily **9:00 AM IST** (`30 3 * * *` UTC in [`vercel.json`](../vercel.json)) pending-dues digest via Resend Email &/or WhatsApp Cloud API. |

## 4. Payments & Go-Live Checklist
- Point Razorpay webhook to `https://<your-domain>/api/razorpay-webhook` subscribed to `payment.captured`.
- Test in **Razorpay Test Mode** first before flipping live keys.
- Replace placeholder WhatsApp number, UPI ID, bank details, studio address, and real daylight saree photos before accepting real orders.
