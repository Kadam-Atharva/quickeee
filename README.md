# STRIDE. — Quickeee Engineering Assignment

**STRIDE.** is a 5-screen e-commerce shopping flow for an independent Indian sneaker & urban footwear drop store, built strictly with **Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4** — zero extra UI libraries, zero backend, and 100% mocked payments.

> **Made with ❤ by Atharva Kadam** — rendered persistently in a fixed bar at the bottom of every screen.

## Live Demo & Walkthrough Video

- **Live App (Vercel):** [https://stride-ten-teal.vercel.app/](https://stride-ten-teal.vercel.app/)
- **Walkthrough Video (Google Drive):** [Watch full flow recording](https://drive.google.com/file/d/1z2hPvdZarulBDfYjLaYAzeE91i0tYh-v/view?usp=sharing)

---

## Screenshots

### Desktop (`1440px`)

| 01 · Product Listing | 02 · Bag |
| :---: | :---: |
| ![Desktop Product Listing](docs/screenshots/desktop-01-listing.jpg) | ![Desktop Bag](docs/screenshots/desktop-02-bag.jpg) |

| 03 · Coupons | 04 · Checkout & Payment |
| :---: | :---: |
| ![Desktop Coupons](docs/screenshots/desktop-03-coupons.jpg) | ![Desktop Checkout](docs/screenshots/desktop-04-checkout.jpg) |

| 05 · Payment Success |
| :---: |
| ![Desktop Payment Success](docs/screenshots/desktop-05-success.jpg) |

### Mobile

| 01 · Listing | 02 · Bag | 03 · Coupons | 04 · Checkout | 05 · Success |
| :---: | :---: | :---: | :---: | :---: |
| ![Mobile Listing](docs/screenshots/mobile-01-listing.jpg) | ![Mobile Bag](docs/screenshots/mobile-02-bag.jpg) | ![Mobile Coupons](docs/screenshots/mobile-03-coupons.jpg) | ![Mobile Checkout](docs/screenshots/mobile-04-checkout.jpg) | ![Mobile Success](docs/screenshots/mobile-05-success.jpg) |

---

## End-to-End Shopping Workflow

```mermaid
flowchart LR
  S1["01 · Listing (/)"] -->|"Pick variant & Add to Bag"| S2["02 · Bag (/bag)"]
  S2 -->|"Apply / Change coupon"| S3["03 · Coupons (/coupons)"]
  S3 -->|"Apply coupon (auto-return)"| S2
  S2 -->|"Proceed to Checkout"| S4["04 · Checkout (/checkout)"]
  S4 -->|"fail@upi (mock decline)"| F["Retry banner (bag kept)"]
  F -->|"Retry / Switch method"| S4
  S4 -->|"Valid pay (double-tap locked)"| S5["05 · Success (/success)"]
  S5 -->|"Continue shopping (clears bag)"| S1
```

### How State & Totals Stay in Sync Across Every Screen
All 5 screens read from one React context (`context/StoreContext.tsx`) backed by `useSyncExternalStore` + `localStorage` (`stride_store_v1`) and one pure pricing function (`lib/pricing.ts`):
- **Single source of truth**: `calculatePriceBreakdown()` computes `itemCount`, `totalMrp`, `productDiscount`, `subtotal`, `couponDiscount`, `deliveryFee`, `amountPayable`, `totalSavings`, and `amountForFreeDelivery`.
- **Live Header Sync**: `components/Header.tsx` stays mounted across routes, displaying the live free-delivery ticker, wishlist count, animated bag count badge, and live payable rupee amount (`md+`).
- **Refresh & Cross-Tab Survival**: Bag items, wishlist IDs, applied coupon code, saved mock addresses, last-used payment method type, and latest order receipt survive refreshes and sync across browser tabs automatically via `window` `storage` events.
- **Privacy Guarantee**: Full card numbers and CVVs are kept **only** in component memory during checkout and are **never** written to `localStorage`.

---

## Detailed Guide: How to Start the App Locally

### Prerequisites
- **Node.js** `>= 20.x` (recommended LTS)
- **npm** `>= 10.x` (bundled with Node.js)
- Internet access during `next build` so `next/font/google` can fetch `Bricolage Grotesque`, `DM Sans`, and `JetBrains Mono`

### 1. Clone the repository & enter the Next.js folder
```bash
git clone <your-repo-url>
cd quickeee
```
*(If your repo root is the parent folder, make sure you `cd quickeee` where `package.json` lives.)*

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.
- Screen 01 (Listing): `http://localhost:3000/`
- Screen 02 (Bag): `http://localhost:3000/bag`
- Screen 03 (Coupons): `http://localhost:3000/coupons`
- Screen 04 (Checkout): `http://localhost:3000/checkout`
- Screen 05 (Success): `http://localhost:3000/success`

### 4. Verify code quality & production build
```bash
npm run lint     # Runs ESLint (Next.js + React 19 + TypeScript rules)
npm run build    # Compiles TypeScript + builds optimized static routes via Turbopack
npm run start    # Serves the production build locally on http://localhost:3000
```

### 5. Deploy to Vercel (Recommended)
1. Push the project to a **public GitHub repository**.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Set **Root Directory** to `quickeee` (leave Build Command as `npm run build` and Output Directory as default).
4. Zero environment variables are required. Click **Deploy**.

### Troubleshooting
- **Fonts fail to download during build**: Check outbound internet access to `fonts.googleapis.com` (offline corporate proxies may block it).
- **Port 3000 already in use**: Start on another port with `npx next dev -p 3001`.
- **Reset saved demo data**: Clear `stride_store_v1` in browser DevTools → Application → Local Storage, or click **Clear bag** on `/bag`.

---

## PDF Requirements Checklist

### Ground Rules & Cross-App Requirements
- [x] Responsive build from **360px phone to 1440px desktop**
- [x] Pure **Next.js** stack (`16.5.3`, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`)
- [x] No backend — mocked TypeScript modules in `data/`
- [x] Free / original cohesive product imagery (`public/products/` — 13 unique studio sneaker photos)
- [x] Money in **Indian numbering format** everywhere (`₹899`, `₹4,299`, `₹11,999`) via `Intl.NumberFormat("en-IN")`
- [x] Always-visible footer on every screen: **`Made with ❤ by Atharva Kadam`**
- [x] Bag, coupon, and totals stay in sync on every screen (including live header total!)
- [x] Bag (plus wishlist, coupon, addresses, last payment method type, latest order) survives refresh & tab restart
- [x] Basics of accessibility: `<label>` / `sr-only`, ARIA roles (`tablist`, `radiogroup`, `dialog`, `alert`, `status`), visible orange focus outlines, ≥44px tap targets, `Escape` & `/` shortcuts, `prefers-reduced-motion`
- [x] Clean separation of concerns: `components/`, `context/`, `data/`, `lib/`, `types/`
- [x] Incremental git commits that tell the story (`git log --oneline`)

### Screen 01 · Product Listing (`/`)
- [x] **13 products** (exceeds 12 minimum); each card shows image, brand, name, selling price, struck-through MRP, and discount %
- [x] **Sort** by Price (Low → High & High → Low), Discount (`Best Deals`), and Featured
- [x] **Filters**: Category pills (`All`, `Runners`, `Retro Court`, `High-Tops`, `Trail`, `Slides`), Size (`UK 6`–`UK 11`), Price Range (`Under ₹3,000`, `₹3,000–₹6,000`, `Above ₹6,000`), active filter chips, and `Clear all`
- [x] **Add to bag with variant choice**: color swatch preview + UK size picker in a swipe-down bottom sheet (mobile) / dialog (desktop) with low-stock indicator and inline validation
- [x] **Live bag icon, count & payable amount** in sticky header
- [x] **Loading & empty states**: geometry-matched shimmer skeletons + clear search/wishlist empty states
- [x] *Nice to have*: **Search** (`/` shortcut), **Wishlist** (persisted + header filter toggle), **Skeleton loaders**, **Image swipe / mouse-drag carousel & hover arrows**, plus **Scroll-to-top** floating button

### Screen 02 · Bag (`/bag`)
- [x] Each item shows image, brand, name, variant pill (color + size), selling price, struck-through MRP, quantity stepper (`1`–`10`), and remove action
- [x] **Variant can be changed inline** via the reusable `VariantSheet` (`mode="edit"`); switching to an already-present variant merges quantities automatically
- [x] **Price breakdown**: Total MRP, discount on MRP, coupon discount, delivery fee, and amount payable
- [x] **Free delivery above `₹999`**, otherwise `₹49` — animated progress bar shows **`Add ₹X more for free delivery`** plus a 1-tap top-up product suggestion
- [x] **Link to coupons (`/coupons`)**: shows eligible coupon count, applied coupon with **Remove**, and paused notice if quantity reduction drops subtotal below coupon minimum
- [x] **Empty bag state** with `Explore drops` CTA and quick-add strip from saved wishlist items
- [x] *Nice to have*: **Undo after remove**, **Move to wishlist**, **“You're saving ₹X” highlight**, **Swipe-left-to-remove gesture**, **Clear bag with Undo** (when ≥ 2 lines), and **Sticky mobile checkout bar**

### Screen 03 · Coupons (`/coupons`)
- [x] **6 coupons** (exceeds 5 minimum), each with code, title, description, minimum order, and expiry
- [x] **Split into Available and Unavailable** with exact unlock reason (e.g. `Add ₹100 more to unlock`) and unlock progress bar
- [x] **Both flat and percentage coupons**:
  - Flat: `FIRST200` (₹200 off, min ₹999), `DROP500` (₹500 off, min ₹3,999), `GRAIL1000` (₹1,000 off, min ₹7,999)
  - Percentage: `QUICKEEE10` (10% off up to ₹500, min ₹1,499), `STRIDE15` (15% off up to ₹300, min ₹1,999), `WEEKEND20` (20% off up to ₹800, min ₹4,499)
- [x] **One coupon at a time** — applying immediately updates totals and returns to `/bag`
- [x] **Manual code entry** with auto-uppercase and clear validation errors (empty, invalid, already applied, min-order shortfall)
- [x] *Nice to have*: **“Best offer” highlight** (auto-ranked by highest rupee savings), **Expand / collapse terms** accordion, **Copy code** button

### Screen 04 · Checkout & Payment (`/checkout`)
- [x] **100% mocked** — zero real payment gateway, full card numbers & CVVs never persisted
- [x] **Delivery address**: saved address display + **Change** radio picker + **Add new address** form with full inline validation
- [x] **Order summary always in view**: sticky side panel on desktop + sticky bottom bar with expandable summary sheet on mobile
- [x] **UPI**: Google Pay, PhonePe, Paytm quick picks + UPI ID input with format validation
- [x] **Card**: number grouped in fours, `MM/YY` expiry validation (rejects expired cards), CVV, cardholder name, and live **Visa / Mastercard / RuPay** detection
- [x] **Net Banking**: 6 popular banks as quick picks + full dropdown list of **16 Indian banks**
- [x] **Cash on Delivery**: enabled **only for orders under `₹5,000`**; cleanly disabled with exact reason above `₹5,000`
- [x] **Smart Pay button** shows exact amount and stays disabled with a clear helper hint until valid
- [x] **Processing state with double-taps blocked**: synchronous `useRef` guard + disabled button + calm multi-step processing shield
- [x] *Nice to have*: **Saved cards (masked)** requiring CVV confirmation, **Delivery slot picker**, **Remember last used method type**, **Keyboard-friendly form flow**

### Screen 05 · Payment Success (`/success`)
- [x] Clear success state with tasteful **SVG checkmark stroke-draw & subtle confetti animation**
- [x] **Order ID** (with 1-tap copy), **amount paid/due**, **payment method**, and **date & time**
- [x] **Items summary**, shipping address, delivery slot, and **estimated delivery date**
- [x] **“Continue shopping” clears the bag** and returns to `/`
- [x] *Nice to have*: **Mock failure path with retry** (`fail@upi` on Checkout), **Download receipt (`.txt`)**, **Share** (Web Share API + clipboard fallback), **Print / PDF** (`@media print` layout)

---

## Quick Edge-Case Testing Table

| Test Case | Steps | Expected Result |
|---|---|---|
| Free delivery rule | Add **Chalk Quilted Puff Slide** (`₹899`, qty 1) → `/bag` | Shows `Add ₹101 more for free delivery`, `₹49` delivery fee, total `₹948`. Bump qty to `2` (`₹1,798`) → `FREE` delivery unlocked. |
| Coupon shortfall | With `₹899` in bag, visit `/coupons` | All 6 coupons are locked; `FIRST200` shows `Add ₹100 more to unlock`. Typing `DROP500` gives exact shortfall message. |
| Coupon auto-pause | Apply `DROP500` (min `₹3,999`), return to `/bag`, drop qty below `₹3,999` | Coupon stays visible with `₹0` discount and explains how much to add to re-activate. |
| Card brand detect | `/checkout → Card → New card` | Prefix `4…` → **Visa**, `51–55…` → **Mastercard**, `60 / 65 / 81 / 82 / 508…` → **RuPay**. |
| COD ₹5,000 limit | Bag total `≥ ₹5,000` on `/checkout` | COD is disabled with reason shown; automatically falls back to UPI if COD was previously selected. |
| Mock failure & retry | `/checkout → UPI → Enter UPI ID → fail@upi` | Declined banner appears, no money deducted, bag stays intact, Retry button works. |
| Refresh persistence | Add items, wishlist a pair, apply coupon, reload page | Header count, header total, bag items, wishlist, and coupon survive intact. |

---

## Design Direction & Thought Process

- **Visual identity**: Warm editorial gallery (`#FAF7F2` canvas, `#FFFFFF` cards, `#F2EDE4` studio backdrop, `#141413` ink, `#E8532A` vermilion accent, `#147347` emerald savings) paired with `Bricolage Grotesque` (display), `DM Sans` (body), and tabular `JetBrains Mono` (prices & codes).
- **Why zero external UI packages?** Keeping only Next.js, React, and Tailwind keeps the bundle lean, eliminates dependency surprises, and makes every interaction — swipe carousels, drag-to-dismiss sheets, undo toasts, card formatting, and pricing — straightforward to explain line-by-line in an engineering review call.
- **Honest trade-offs & next steps**:
  - Multi-angle product slides currently use framing crops of a single cohesive studio photo per SKU; production would swap in distinct side/heel/top/sole images from a CDN.
  - Only the latest order receipt is stored; adding a multi-order `/orders` history page and automated unit tests (Vitest) for `lib/pricing.ts` and `lib/validation.ts` would be the next high-value iteration.

---

## Repository Structure

```
quickeee/
├── app/
│   ├── layout.tsx            # Fonts, StoreProvider, ToastHost & always-visible Footer
│   ├── globals.css           # Tailwind v4 tokens, animations & print receipt CSS
│   ├── page.tsx              # Screen 01: Product Listing
│   ├── bag/page.tsx          # Screen 02: Bag
│   ├── coupons/page.tsx      # Screen 03: Coupons
│   ├── checkout/page.tsx     # Screen 04: Checkout & Payment
│   └── success/page.tsx      # Screen 05: Payment Success
├── components/
│   ├── AddressSection.tsx    # Saved / change / add mocked delivery address
│   ├── BagClient.tsx         # Screen 02 orchestration & mobile sticky bar
│   ├── BagItemCard.tsx       # Swipe-to-remove card, stepper & variant trigger
│   ├── CatalogClient.tsx     # Screen 01 orchestration, search/sort/filter
│   ├── CheckoutClient.tsx    # Screen 04 orchestration, slot, summary & processing
│   ├── CouponCard.tsx        # Ticket card, best offer, copy & terms accordion
│   ├── CouponsClient.tsx     # Screen 03 split lists & manual validation
│   ├── EmptyState.tsx        # Search & wishlist empty states
│   ├── FilterBar.tsx         # Search, category rail, size/price panel & sort
│   ├── FlowProgress.tsx      # 01 → 05 flow stepper navigation
│   ├── Footer.tsx            # Always-visible footer bar
│   ├── Header.tsx            # Free-delivery ticker, saved toggle, live bag count & total
│   ├── Icons.tsx             # Zero-dependency SVG icons
│   ├── PaymentMethods.tsx    # UPI, Card (saved + new), Net Banking, COD
│   ├── PriceSummary.tsx      # Reusable breakdown & coupon status card
│   ├── ProductCard.tsx       # Swipeable image carousel, swatches & quick add
│   ├── ProductSkeleton.tsx   # Geometry-matched shimmer skeleton
│   ├── ScrollToTop.tsx       # Floating scroll-to-top pill on catalog
│   ├── SuccessClient.tsx     # Screen 05 animation, receipt & share/download/print
│   ├── ToastHost.tsx         # Swipe-to-dismiss toasts with Undo / View Bag actions
│   └── VariantSheet.tsx      # Swipe-down mobile sheet / desktop modal (add & edit modes)
├── context/
│   └── StoreContext.tsx      # useSyncExternalStore + localStorage persistence
├── data/
│   ├── checkout.ts           # Mock addresses, slots, saved cards, UPI apps & 16 banks
│   ├── coupons.ts            # 6 flat & percentage coupons
│   └── products.ts           # 13 curated sneaker SKUs
├── lib/
│   ├── format.ts             # formatINR & discount percentage helper
│   ├── pricing.ts            # Single source of truth for all bag & order math
│   └── validation.ts         # UPI, card brand/format/expiry/CVV & address validators
├── types/
│   └── store.ts              # Shared TypeScript interfaces
└── public/products/          # 13 studio sneaker photos (.jpg)
```

---

## Submission Deliverables

- [x] **Public GitHub repository:** [https://github.com/Kadam-Atharva/quickeee](https://github.com/Kadam-Atharva/quickeee)
- [x] **Live deployment (Vercel):** [https://stride-ten-teal.vercel.app/](https://stride-ten-teal.vercel.app/)
- [x] **Walkthrough video (Google Drive):** [Watch full flow recording](https://drive.google.com/file/d/1z2hPvdZarulBDfYjLaYAzeE91i0tYh-v/view?usp=sharing)
- [x] **Screenshots (Desktop & Mobile):** all 5 screens (`01`–`05`) in [`docs/screenshots/`](docs/screenshots/)
