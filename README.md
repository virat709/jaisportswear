# Jai Sportswear

A full demo e-commerce storefront for a sports shop, built with Next.js (App Router).

## Features

- Responsive product catalog with 21 products across 2 categories (Footwear, Apparel)
- Search by name, category or sport
- Filters: category checkboxes, max-price slider, and sorting
- Product cards with ratings, badges, discounts and quick-add size selection
- Persistent shopping cart (saved in localStorage) with quantity controls
- Cart drawer with free-shipping threshold and totals
- Checkout form with validation and order confirmation
- Mobile navigation and filter drawer
- Toast notifications
- Firebase (Firestore + Storage) with local-data fallback — see below
- Role accounts: customers, manager, and owner (Firebase Auth + Firestore role profiles)

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

Product data lives in `data/products.js`. Product photos are local files in `public/products/` (the hero photo is `public/hero-athlete.webp` and the logo is `public/logo/logo.jpg`), so no internet connection is needed to display them — only the Google Fonts stylesheet in `app/globals.css` is loaded remotely.

## Firebase setup (Firestore now, Storage later)

The app reads its catalog from the Firestore `products` collection and saves checkout
orders to `orders` when Firebase is configured (see `lib/firebase.js`, `lib/shopData.js`).
If Firebase is not configured, unreachable, or the `products` collection is empty, the
shop transparently falls back to the local catalog in `data/products.js`.

One-time setup:

1. Copy `.env.local.example` to `.env.local` and fill in your web app config
   (Firebase console → Project settings → General → Your apps). `.env.local` is git-ignored.
2. In the Firebase console:
   - **Build → Firestore Database → Create database** (any location).
   - **Authentication → Sign-in method → Email/Password → Enable** (needed for role logins).
   - *(Later upgrade — optional) **Build → Storage → Get started** to enable photo uploads.*
   - For the first seed only, temporarily use test-mode rules (allow read/write) so the
     unauthenticated seed script can write. Run `npm run seed`, then paste the contents
     of `firestore.rules` into Firestore → Rules and Publish.
   - Replace `owner@jaisportswear.com` in `firestore.rules` with the real owner email
     (same value as `NEXT_PUBLIC_OWNER_EMAIL` in `.env.local`).
3. Seed the catalog (Firestore only — images stay as local `/products/...` paths):

   ```bash
   npm run seed
   ```

   This writes all 21 products to Firestore. Re-running overwrites the same docs.
   When you later enable Storage, upgrade with `npm run seed -- --storage` to also
   upload the photos and store their download URLs instead of local paths.

Notes:

- Checkout orders are saved to `orders/{orderNumber}` **without** card number/expiry/CVC —
  never store raw card data in Firestore; use a payment gateway (Razorpay/Stripe) for payments.
- Product `image` is a local path (`/products/….webp`) for now. After the Storage
  upgrade it can hold a Storage download URL instead (see `uploadProductImage` in
  `lib/shopData.js`); the file-picker in the manager form starts working once the
  Storage bucket exists, and until then it shows guidance to paste a URL/path.
- `firebase.json` points at the rules files if you later deploy rules with the Firebase CLI.

## Roles: customer / manager / owner

Sign-in is at `/login` (header account icon). New registrations start as **customers**;
the account whose email matches `NEXT_PUBLIC_OWNER_EMAIL` is the **owner** automatically.

- **Customer** (`/account`): browse and order as guest or signed-in; signed-in customers
  see their order history and order statuses there.
- **Manager** (`/manager`): re-edit everything on any product — details, multiple images
  (gallery on the card), stock quantity, cost price, selling offers (offer price with
  dates/label, discount %, Buy-X-Get-Y-free) and combos (a product can be a standalone combo
  bundle shown in the storefront Combo offers section, or carry a "combo with…" partner
  offer) — submitted as requests for owner approval; photos via URL/local path for now,
  file upload after the Storage upgrade. Also stock **buy** requests
  (qty, cost price, supplier, date). Daily manual sales are entered one buyer at a time
  ("+ New Sale": buyer name, WhatsApp number, one or more products with qty/price, then
  Sold) and saved as pending entries; at day end the manager submits the whole day and
  the owner approves it — only then do stock deduct and the buyer join the manager-only
  Customers list (auto-built, editable, with a direct WhatsApp chat button per customer).
  Rejected days unlock for fixing and resubmission. The Daily sales tab also shows that
  date's online-order total automatically. The manager
  sees per-product buy/sell/profit. Nothing
  goes live until the owner approves. Order status updates (placed → confirmed → shipped →
  delivered/cancelled) apply immediately. The owner promotes a registered user to manager
  from the owner dashboard's Users table.
- **Owner** (`/owner`): see everything the manager does — pending requests with before/after
  diffs to approve/reject, the manager's daily sales reports to approve/reject (with a
  "today's approved sales" total), all orders (read-only; the manager manages statuses), all users,
  stock levels, and the buy/sell ledger with totals for bought, sold, stock value, and
  estimated profit. Product add/edit/remove and stock buying are manager work (submitted as
  requests) — the owner dashboard has no direct product/buy forms.

Both manager and owner also have an **Analytics** tab (KPIs, 14-day revenue trend, orders by
status, revenue by category, top products) computed from orders/manual sales/buy ledger.
Analytics read real data only (approved manual sales count; pending/rejected don't).
The dev-preview login bypass is disabled in production builds regardless of env settings.

Placed orders decrement tracked stock and write `sell` entries to `stockMovements`;
approved buys write `buy` entries. Products show stock status on their cards once tracked
(stock > 0 or a cost price recorded); untracked products remain purchasable as before.

## Database decision

Ship the client demo on Firebase first. After launch validation, migrate **fully** to
Supabase (Auth + Postgres, Storage later) for SQL reporting and atomic stock
transactions — see `docs/supabase-migration.md` for the schema, RLS/RPC plan, and
file-by-file swap map. A hybrid (Firebase Auth + Supabase DB) is intentionally avoided.

## Deployment checklist (deferred to publish time)

The app currently runs as a demo/preview (local catalog fallback, dev-preview portals).
Before publishing, complete:

- [ ] Set the real owner email in `.env.local` (`NEXT_PUBLIC_OWNER_EMAIL`) and in
      `firestore.rules` / `storage.rules` (replacing `owner@jaisportswear.com`),
      then sign up that account at `/login` (it becomes owner automatically).
- [ ] Console: create Firestore database, enable Authentication → Email/Password,
      publish the current `firestore.rules`, run `npm run seed` under temporary
      test rules first, then republish the strict rules.
- [ ] Set all `NEXT_PUBLIC_FIREBASE_*` env vars in the hosting provider and confirm
      `NEXT_PUBLIC_DEV_PREVIEW` is unset/false there (production builds ignore it anyway).
- [ ] Replace the demo card form with a real payment gateway (Razorpay/Stripe) or
      launch as COD/UPI-only — never collect card numbers without a gateway.
- [ ] Run a clean production build with the dev server stopped and test the full
      flow on the deployed URL: login → order → manager request → owner approval →
      day submit → owner approval.
- [ ] Optional later upgrades: enable Firebase Storage (`npm run seed -- --storage`),
      password-reset flow, image compression.
