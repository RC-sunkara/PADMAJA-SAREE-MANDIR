# Padmaja Saree Mandir

A 360° luxury Indian silk saree storefront and PIN-protected **Seller Studio** prototype—built for Padmaja's 30-year home-based curation business (Est. 1996).

## Design System — Strict 3-Color 60-30-10 Rule
| Proportion | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **60%** (Dominant) | Warm Silk Ivory | `#FAF6F0` | Page canvas, cards, editorial negative space |
| **30%** (Secondary) | Deep Royal Crimson | `#6E0D19` | Typography, hero artwork, buttons, trust bar, CTA banner |
| **10%** (Accent) | Burnished Zari Gold | `#A67C1E` | Hairline borders, zari shimmer, badges, eyebrow labels, focus rings |

- **Typography:** `Cormorant Garamond` (Display Serif) + `Plus Jakarta Sans` (Body Sans)
- **Motion:** Fluid `IntersectionObserver` silk reveals, trust bar count-up animation, zari-gold hover shimmer, hero ambient drift & subtle mouse parallax, skeleton loading transitions, and slide-out drawer animations—all respecting `prefers-reduced-motion`.

## Features Included
### Customer Storefront
- Editorial Hero + animated Trust Bar (`30+` Years of Trust, `12+` Weaving Clusters, `100%` Authentic Weaves, Global Delivery)
- Bento-style modular product grid with a featured highlight card and Curator's Promise story tile
- **Command Palette (`Ctrl+K` / `⌘K`)** for instant search across weaves, SKUs, and quick actions (currency switch, video drape booking, Seller Studio)
- Live Search + Visual **Weave Filter Thumbnail Strip** (`All`, `Kanchipuram`, `Banarasi`, `Pochampally`, `Gadwal`, `Chanderi`, `Organza`) synced with dropdown Filters (Weave, Occasion, Price Range, In-Stock Only) + Sort
- Watermark-free sample silk photography in `images/` for the Hero, Home Studio, and all 6 weave categories (plus a real Flat-Lay ↔ Draped Hero photo toggle on `PSM-KAN-001`)
- **Flat-Lay / Model Pose** instant photo switcher on every saree card & Quick-View modal
- **INR / USD** live currency toggle across cards, Quick View, bag, wishlist, checkout, confirmation, and Seller Studio
- Shareable saree links with WhatsApp sharing and `#saree-<id>` deep-link support into Quick View
- Stock validation preventing overselling (excluding `Draft` and `Sold Out` listings from cart & checkout)
- Wishlist (Saved Treasures) + Slide-Out Shopping Bag with touch swipe-to-close
- Interactive **Accordion FAQ**, Patron Reviews, and **30-Year Story** section
- **Thumb-zone mobile bottom navigation bar** (Home, Search, Saved, Bag, Drape) with safe-area padding
- Demo Checkout with **UPI, Card, EMI (3/6/9/12-month live breakdown), Payment Link, and WhatsApp Order**
- Live WhatsApp Video Drape booking form & Order Confirmation summary

### Seller Studio (PIN-Protected Demo Workspace)
- Click **Seller Studio** in the top bar and enter demo PIN **`1996`** (stored in `sessionStorage` until locked)
- Live KPI Dashboard (Total Sarees, Published Live, Low Stock Alerts, Sold Out)
- Full CRUD inventory manager with `+` / `-` stock buttons, one-click Publish / Mark Sold Out, and synced stock ↔ status controls
- Drag-and-drop / phone camera photo upload with automatic client-side image compression
- **AI Model Pose Studio** workflow with cover-fit framing, before/after comparison, and mandatory **Human Quality Check** approval gate before publishing (ready to connect to a secure serverless endpoint `/api/ai-pose`)
- All demo edits persist locally in `localStorage` (`psm_sarees_v4` for catalog + `psm_*_v3` for bag/wishlist/currency) with a one-click **Reset Demo Data** action

## How to Preview Locally
1. Open `index.html` directly in Chrome, Edge, or any modern browser — or serve this folder locally (e.g., `npx serve .` or `python -m http.server 8080`).
2. Press **`Ctrl+K` / `⌘K`** to open the Command Palette, or click **₹ INR / $ USD** to test live currency & EMI conversion.
3. Click **Seller Studio** and enter demo PIN **`1996`** to manage inventory, upload photos, and test the AI Model Pose preview workflow.

## Production Go-Live Roadmap
Right now this is a complete front-end prototype using `localStorage` and `sessionStorage`. To launch for real customers and payments:

| Step | Purpose | Recommended Tool |
| :--- | :--- | :--- |
| **1. Database & Seller Auth** | Shared real-time inventory + replace demo PIN `1996` with real auth (Magic Link / WhatsApp OTP) | Supabase or Firebase |
| **2. Cloud Photo Storage** | Fast WebP-optimized saree photography (plus replace `images/hero-saree.jpg` and `images/padmaja-portrait.jpg`) | Cloudinary or AWS S3 |
| **3. Secure AI Try-On Backend** | Run `generateAIModelImage()` via `/api/ai-pose` without exposing API keys | Vercel / Netlify Serverless Function |
| **4. Live Payments & EMI** | Real UPI, Indian/International Cards, 3/6/9/12-month EMI + webhooks | Razorpay or Stripe |
| **5. WhatsApp Business** | Update `CONFIG.whatsappNumber` in `script.js` | WhatsApp Business App |
| **6. Hosting & Custom Domain** | Global HTTPS hosting (`padmajasareemandir.com`) | Netlify / Vercel + Cloudflare/Namecheap |

## License / Ownership
Created for Padmaja Saree Mandir. Demo data and simulated checkout/AI previews are included for safe testing.
