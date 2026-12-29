# Padmaja Saree Mandir

A 360° luxury Indian silk saree storefront and built-in **Seller Studio** prototype—built for Padmaja's 30-year home-based curation business (Est. 1996).

## Design System — Strict 3-Color 60-30-10 Rule
| Proportion | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **60%** (Dominant) | Warm Silk Ivory | `#FAF6F0` | Page canvas, cards, editorial negative space |
| **30%** (Secondary) | Deep Royal Crimson | `#6E0D19` | Typography, hero artwork, buttons, trust bar, CTA banner |
| **10%** (Accent) | Burnished Zari Gold | `#A67C1E` | Hairline borders, zari shimmer, badges, eyebrow labels, focus rings |

- **Typography:** `Cormorant Garamond` (Display Serif) + `Plus Jakarta Sans` (Body Sans)
- **Motion ("Silk Page AI Effect"):** Fluid `IntersectionObserver` reveals, zari-gold hover shimmer, hero ambient drift & subtle mouse parallax, slide-out drawer transitions — respecting `prefers-reduced-motion`.

## Features Included
### Customer Storefront
- Editorial Hero + Trust Bar (30-Year Legacy, 6+ Weaving Clusters, 0% No-Cost EMI, Insured Global Delivery)
- Live Search + Filters (Weave, Occasion, Price Range, In-Stock Only) + Sort
- **Flat-Lay / Model Pose** instant photo switcher on every saree card & Quick-View modal
- **INR / USD** live currency toggle for local & global buyers
- Stock validation preventing overselling (e.g., `"Only 1 Hand-Picked Piece"`)
- Wishlist (Saved Treasures) + Slide-Out Shopping Bag
- Demo Checkout with **UPI, Card, EMI (3/6/9/12-month live breakdown), Payment Link, and WhatsApp Order**
- Live WhatsApp Video Drape booking form & Order Confirmation summary

### Seller Studio (Toggle in Top Nav)
- Live KPI Dashboard (Total Sarees, Published Live, Low Stock Alerts, Sold Out)
- Full CRUD inventory manager with `+` / `-` stock buttons and one-click Publish / Mark Sold Out
- Drag-and-drop / phone camera photo upload with automatic client-side image compression
- **AI Model Pose Studio** workflow with mandatory **Human Quality Check** approval gate before publishing (ready to connect to a secure serverless endpoint `/api/generate-model-pose`)
- All demo edits persist locally in `localStorage`

## How to Preview Locally
1. Double-click `index.html` to open it in Chrome, Edge, or any modern browser.
2. Click **₹ INR / $ USD** to test live currency & EMI conversion.
3. Click **Seller Studio** in the top navigation bar to manage inventory, upload photos, and test the AI Model Pose preview workflow.

## Production Go-Live Roadmap
Right now this is a complete front-end prototype using `localStorage`. To launch for real customers and payments:

| Step | Purpose | Recommended Tool |
| :--- | :--- | :--- |
| **1. Database & Seller Auth** | Shared real-time inventory + password-protected Seller Studio | Supabase or Firebase |
| **2. Cloud Photo Storage** | Fast WebP-optimized saree photography | Cloudinary or AWS S3 |
| **3. Secure AI Try-On Backend** | Run `generateAIModelImage()` via `/api/generate-model-pose` without exposing API keys | Vercel / Netlify Serverless Function |
| **4. Live Payments & EMI** | Real UPI, Indian/International Cards, 3/6/9/12-month EMI + webhooks | Razorpay or Stripe |
| **5. WhatsApp Business** | Update `CONFIG.whatsappNumber` in `script.js` | WhatsApp Business App |
| **6. Hosting & Custom Domain** | Global HTTPS hosting (`padmajasareemandir.com`) | Netlify / Vercel + Cloudflare/Namecheap |

## License / Ownership
Created for Padmaja Saree Mandir. Demo data and simulated checkout/AI previews are included for safe testing.
