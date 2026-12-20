# STRIDE. — 5-Screen Quick-Commerce Shopping Flow

An editorial sneaker & urban footwear shopping flow built for the **Quickeee Software Development Intern Engineering Assignment**, using **pure Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4** — zero external UI libraries, zero backend, 100% mocked payments.

> **Made with ❤ by Atharva Kadam** (rendered persistently at the bottom of every screen).

---

## Screens Built

1. **01 · Product Listing (`/`)**
   - 13 curated sneaker & footwear drops with unique studio photography (`public/products/`), brand, name, selling price, struck-through MRP, and discount %.
   - Sort by Featured, Price (Low → High / High → Low), and Discount (`Best Deals`).
   - Filter by category (Runners, Retro Court, High-Tops, Trail, Slides), size (`UK 6`–`UK 11`), price range, and live search (`/` keyboard shortcut).
   - Interactive multi-angle **swipe / mouse-drag carousel** on every card, desktop hover arrows, colorway swatch preview, and wishlist toggle with spring pop animation.
   - Variant picker **bottom sheet on mobile (swipe-down-to-dismiss)** / centered dialog on desktop with low-stock nudges and inline validation.
   - Shimmer skeleton loaders on initial mount and clear empty states for search & wishlist.

2. **02 · Bag (`/bag`)**
   - Quantity stepper (`1`–`10`, trash icon at `1`), inline **variant editor** (merges quantities automatically when switching to an existing variant), **swipe-left-to-remove** gesture, **Move to wishlist**, and **Undo after remove** toast.
   - Single-source-of-truth price breakdown: Total MRP, discount on MRP, coupon discount, delivery fee, and amount payable in Indian format (`₹1,299`, `₹12,499`).
   - Free delivery above `₹999` (otherwise `₹49`) with animated progress bar, `"Add ₹X more for free delivery"` message, and 1-tap top-up suggestion.
   - Applied coupon card with **Remove** action and clear paused-state notice if subtotal drops below coupon minimum order.
   - `"You're saving ₹X"` emerald highlight, sticky desktop summary, sticky mobile checkout bar, and empty bag state with quick-add wishlist items.

3. **03 · Coupons (`/coupons`)**
   - 6 flat and percentage coupons (`FIRST200`, `QUICKEEE10`, `STRIDE15`, `DROP500`, `WEEKEND20`, `GRAIL1000`) styled as perforated ticket stubs with code, title, description, minimum order, and expiry.
   - Automatically split into **Available** (sorted by highest rupee savings) and **Unavailable** (with exact `"Add ₹X more to unlock"` shortfall & progress bar).
   - **"Best offer" highlight** dynamically computed for the current bag subtotal.
   - One coupon at a time — applying immediately returns to `/bag` with updated totals.
   - Manual code entry with clear validation messages, **copy code**, and expandable **terms & conditions** accordion.

4. **04 · Checkout & Payment (`/checkout`)**
   - Saved address display with **Change** picker and validated **Add new address** form (mocked).
   - **Delivery slot picker** (Standard Express, Morning, Evening).
   - All 4 mocked payment methods:
     - **UPI**: Google Pay, PhonePe, Paytm quick picks + UPI ID validation (`fail@upi` simulates failure & retry).
     - **Card**: Masked saved cards (CVV required) + new card form grouped in fours, MM/YY expiry check, CVV, cardholder name, and live **Visa / Mastercard / RuPay** detection. Full card details are **never** stored.
     - **Net Banking**: 6 popular banks + dropdown of 16 Indian banks.
     - **Cash on Delivery**: Enabled **only under `₹5,000`**; disabled with a clear explanation otherwise.
   - Sticky order summary on both mobile (with expandable summary sheet) and desktop.
   - Remembers last-used method type only (never card numbers/CVVs).
   - Pay button displays the exact amount, stays disabled with a reason until valid, and uses a synchronous ref guard + full-screen processing overlay to block double taps.

5. **05 · Payment Success (`/success`)**
   - Animated SVG checkmark stroke-draw with subtle confetti bursts (honors `prefers-reduced-motion`).
   - Order ID (with copy button), amount paid/due, payment method, date & time, full items summary, shipping address, and estimated delivery date.
   - **Download receipt** (`.txt`), **Share** (Web Share API with clipboard fallback), and **Print / PDF** (`@media print` styles).
   - **Continue shopping** clears the bag and returns to `/`.

---

## Testing Edge Cases Quickly

| Flow / Rule | How to test |
|---|---|
| Free delivery threshold (`₹999`) | Add **Chalk Quilted Puff Slide** (`₹899`) → `/bag` shows `Add ₹101 more for free delivery` + `₹49` fee. Increase qty to `2` → `FREE` delivery unlocked. |
| Coupon minimum order shortfall | With `₹899` in bag, visit `/coupons` → `FIRST200` is locked (`Add ₹100 more to unlock`). Manual entry of `DROP500` displays exact shortfall error. |
| Coupon invalidation when qty drops | Apply `DROP500` (min `₹3,999`), return to `/bag`, reduce quantity below `₹3,999` → coupon discount safely drops to `₹0` with a clear explanation. |
| Mock payment failure & retry | On `/checkout`, pick **UPI → Enter UPI ID**, enter **`fail@upi`**, tap Pay → bank-declined alert with **Retry**, bag remains intact. |
| Cash on Delivery cap (`₹5,000`) | Add items totaling `≥ ₹5,000` → COD option disables cleanly with the reason shown. |
| Card brand detection | On `/checkout → Card → New card`, start typing `4…` (Visa), `51…` (Mastercard), or `60…` / `81…` (RuPay). |
| Persistence across refresh | Add items, wishlist pairs, apply a coupon, place an order, and reload the browser — state stays synced via `useSyncExternalStore` + `localStorage`. |

---

## Design Direction & Thought Process

- **Aesthetic**: Warm editorial gallery (`#FAF7F2` canvas, `#FFFFFF` cards, `#F2EDE4` studio image stage, `#141413` ink, `#E8532A` vermilion accent, `#147347` emerald savings) paired with `Bricolage Grotesque`, `DM Sans`, and tabular `JetBrains Mono` for razor-aligned rupee pricing.
- **Zero extra dependencies**: Every icon, carousel swipe gesture, bottom-sheet drag-to-dismiss, validation rule, and animation is built cleanly with native React, TypeScript, CSS, and pointer events — keeping bundle size minimal and every line explainable in an interview review.
- **Key Architectural Decisions**:
  - **Single source of truth for money** (`lib/pricing.ts`): All 5 screens call the exact same pure function `calculatePriceBreakdown`, guaranteeing totals never drift between screens.
  - **Hydration-safe persistence** (`context/StoreContext.tsx`): Built on React 19's `useSyncExternalStore` instead of `setState` inside `useEffect`, preventing SSR mismatches, cascading renders, and lint warnings while enabling cross-tab sync.
  - **Clean separation**: `data/` (mock JSON-like modules), `lib/` (pure formatting, pricing, validation), `types/` (TypeScript contracts), `context/` (state + persistence), and `components/` (focused UI modules).
- **Trade-offs & What I'd Improve Next**:
  - Multi-angle product slides currently use framing crops of a single cohesive studio photo per SKU; with real photography/CDN storage I'd swap in true front/heel/sole shots per colorway.
  - Order history is currently limited to the latest order receipt; adding a dedicated `/orders` list and unit tests (Vitest) for `lib/pricing.ts` and `lib/validation.ts` would be the next high-value iteration.

---

## Project Structure

```
quickeee/
├── app/
│   ├── page.tsx          # Screen 01: Product Listing
│   ├── bag/page.tsx      # Screen 02: Bag
│   ├── coupons/page.tsx  # Screen 03: Coupons
│   ├── checkout/page.tsx # Screen 04: Checkout & Payment
│   └── success/page.tsx  # Screen 05: Payment Success
├── components/           # Modular client & server UI components
├── context/              # StoreContext (useSyncExternalStore + localStorage)
├── data/                 # Mock products, coupons, addresses, banks, slots
├── lib/                  # Pure INR formatting, pricing engine & validators
├── types/                # Shared TypeScript interfaces
└── public/products/      # 13 studio sneaker photographs
```

---

## Setup & Deployment

```bash
cd quickeee
npm install
npm run dev      # http://localhost:3000
npm run lint     # ESLint check
npm run build    # Production build
```

Deploy directly to **Vercel** by importing the repository and setting the root directory to `quickeee` (zero environment variables required).
