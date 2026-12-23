# Supabase migration plan (post-demo)

Decision (Dec 2026): launch the client demo on Firebase first (already built).
Migrate **fully** to Supabase — Auth + Postgres — afterwards, driven by the need for
SQL reporting and truly atomic stock/order transactions. A hybrid (Supabase DB +
Firebase Auth) is intentionally avoided: RLS expects Supabase JWTs, so it would force
either third-party JWT federation or a server API layer verifying Firebase tokens —
permanent glue for a solo project. Storage comes later via Supabase Storage.

No Supabase project exists yet, and Firestore has no production data (seed never ran),
which makes this the cheapest possible migration window: **no data migration needed**,
only a data-layer rewrite behind the existing `lib/shopData.js` function signatures.

## Target Postgres schema

Money stored as integer rupees (matches current app). `stock IS NULL` = untracked.

- `profiles` — `id uuid PK → auth.users`, `email text unique`, `role text CHECK (customer|manager|owner)`, `created_at`. Role changes only by owner (RLS).
- `products` — `id bigint GENERATED ALWAYS AS IDENTITY PK` (keeps numeric ids), `name`, `category`, `sport`, `price int`, `old_price int`, `rating numeric`, `reviews int`, `badge`, `description`, `image text`, `images text[]`, `stock int NULL`, `stock_tracked bool DEFAULT false`, `offer_price int`, `offer_label`, `offer_start date`, `offer_end date`, `discount_percent int CHECK 0..90`, `bogo_buy_qty int`, `bogo_get_qty int`, `combo_with_id bigint FK`, `combo_with_name`, `combo_with_image`, `combo_with_category`, `combo_price int`, `combo_items jsonb` (`[{product_id,name,qty,price}]`), `created_at`, `updated_at`.
- `product_costs` — `product_id bigint PK/FK`, `cost_price int`. RLS: staff read, owner write. (Public catalog never selects it.)
- `orders` — `order_number text UNIQUE` (generated server-side in the place-order RPC), `customer_uid uuid NULL FK profiles`, `email` (lowercased), `first_name`, `last_name`, `address`, `city`, `zip`, `subtotal int`, `shipping int`, `total int`, `status text CHECK (placed|confirmed|shipped|delivered|cancelled)`, `created_at`.
- `order_items` — `order_number FK`, `product_id`, `name`, `qty`, `price` (charged), `size`, `combo_items jsonb`, `bogo_buy_qty`, `bogo_get_qty`. (Normalized replacing the embedded items array — enables SQL profit joins.)
- `requests` — `id uuid PK`, `type CHECK (create|update|delete|buy)`, `product_id`, `payload jsonb`, `before jsonb`, `summary`, `summary_product_name`, `buy_qty`, `buy_cost_price`, `buy_supplier`, `buy_date`, `requested_by uuid`, `requested_by_email`, `status CHECK (pending|approved|rejected)`, `reviewed_by`, `reviewed_at`, `created_at`.
- `daily_sales` — `id uuid PK`, `date date`, `total_sale int`, `system_total int`, `manual_total int`, `sale_ids uuid[]`, `entries jsonb` (legacy), `note`, `submitted_by uuid`, `submitted_by_email`, `status`, `reviewed_by/at`, `created_at`.
- `sales` — `id uuid PK`, `date date`, `buyer_name`, `phone` (normalized digits), `email`, `total int`, `note`, `status CHECK (unsubmitted|submitted|approved|rejected)`, `sold_by uuid`, `sold_by_email`, `reviewed_by`, `created_at`, `updated_at`.
- `sale_items` — `sale_id FK`, `product_id`, `name`, `qty`, `price`.
- `customers` — `id uuid PK`, `phone text UNIQUE` (normalized WhatsApp number), `name`, `email`, `total_spent int`, `purchase_count int`, `last_purchase_at`, `created_at`, `updated_at`.
- `stock_movements` — `id uuid PK`, `type CHECK (buy|sell)`, `product_id`, `product_name`, `qty int` (signed), `rate int`, `amount int`, `supplier`, `date`, `order_number`, `request_id`, `created_at`.

## RLS / security model (mirrors current rules, enforced by Postgres)

- Enable RLS on every table. Helper `is_owner()` / `is_staff()` read `profiles.role` for `auth.uid()`.
- `products`: public SELECT of non-cost fields; writes owner-only, except stock-only updates (staff any delta; others bounded decrease — replaced by RPCs below, then remove).
- `product_costs`: staff SELECT, owner write.
- `orders`: INSERT via `place_order` RPC only (no direct client inserts); SELECT staff / own (`customer_uid = auth.uid()`); UPDATE staff status-only (owner any).
- `requests` / `daily_sales` / `sales`: state machines from `firestore.rules` become CHECK + RLS conditions (create own pending/unsubmitted only; transitions only via approval RPCs or owner).
- `customers`: staff read; totals only mutated inside approval RPCs.
- Auth: Supabase Email/Password. Signup trigger creates customer profile; owner promotes manager by updating `profiles.role`. Owner account: sign up with the owner email, then SQL `UPDATE profiles SET role='owner' WHERE email=...` (or an allowlist in the trigger).
- Storage (later): `product-images` bucket, public read, staff write, image MIME + 5MB limits.

## Atomic RPCs (the main upgrade over Firestore client logic)

- `place_order(items jsonb, customer fields...)` — validates stock for every line
  (expanding combos + BOGO free units), decrements, writes order + items +
  sell movements in ONE transaction; returns order_number. Prevents oversell races.
- `approve_request(request_id)` — claims pending→approved and applies
  create/update (stock as delta)/delete/buy incl. `product_costs`, exactly once.
- `approve_daily_sale(report_id)` — claims pending, applies each submitted sale
  (stock, movements, customer totals), marks sales approved; reject path unlocks.
- `set_order_status(order_number, status)` — cancel restores stock + reversal
  movements; un-cancel re-deducts.
- Optional SQL views for analytics: revenue/profit by product, category, period
  (replaces client-side aggregation).

## Client swap map (same exported names → dashboards barely change)

| Firebase today | Supabase replacement |
|---|---|
| `lib/firebase.js` | `lib/supabase.js` — `createClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)` |
| `lib/shopData.js` (all functions) | Same function names, implemented with PostgREST queries + RPCs (`place_order`, `approve_request`, `approve_daily_sale`, `set_order_status`) |
| `context/AuthContext.jsx` | `supabase.auth.onAuthStateChange` + `profiles` row; keep `{user, profile, role, loading, logout, isPreview}` shape (drop preview fake-user, or keep env-gated) |
| `components/LoginForm.jsx` | `signInWithPassword` / `signUp` / `resetPasswordForEmail` |
| `scripts/seed-dataconnect.mjs` (current) | `scripts/seed-supabase.mjs` — insert products (no costs), keep local image paths |
| `firestore.rules` / `storage.rules` / `firebase.json` | `supabase/migrations/*.sql` (tables + RLS + RPCs) + Storage policies later |
| `@/lib/firebase` imports in dashboards | `@/lib/supabase` — `fetchProducts({includePrivate})` maps to products + `product_costs` join for staff |

## Migration sequence (when the time comes)

1. Create Supabase project (region closest to users, e.g. Mumbai `ap-south-1`); note URL + anon key into `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
2. Apply SQL migration (schema + RLS + RPCs + views).
3. Enable Email/Password auth; create owner account; set role owner via SQL.
4. Rewrite `lib/supabase.js`, `lib/shopData.js`, `context/AuthContext.jsx`, `LoginForm.jsx`, seed script behind the same APIs.
5. Parity-test the full matrix: customer signup/order (incl. oversell blocked), manager create/edit/buy requests, owner approve/reject, New Sale → day submit → owner approve (stock moves only then), cancel restores stock, combo/BOGO pricing, profit/analytics numbers vs Firebase demo.
6. Remove `firebase` dependency, Firebase env vars, rules files; keep Git history as the fallback.

## Why not hybrid

Firebase Auth tokens are not Supabase JWTs. Federation (custom JWT issuer/JWKS) and
service-role API routes both add a permanent integration layer to maintain, split the
security model across two vendors, and still leave SQL stock writes non-atomic from
the client. Full migration gives one auth system, one database, transactional RPCs.
