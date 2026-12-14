# Neptus Food

**Maîtrisez votre stock, réduisez vos pertes.** Stock management for cafés and restaurants, in French, English and Arabic (right-to-left).

## Features

- **Login / signup** with email and password, plus **password reset** by email
- **Onboarding**: create your café or restaurant, or **join a team** with a 6-character code
- **Team**: the owner shares the code (also on WhatsApp), sees the members and can remove staff
- **Products**: units, minimum stock, purchase price, supplier, starter packs for cafés and restaurants; every field can be edited later
- **Suppliers** with WhatsApp numbers; edit or delete
- **Deliveries (stock in)**: updates stock and the latest purchase price
- **Waste**: with reasons (expired, spoiled, broken, staff, other) and the weekly loss in MAD
- **Stock count**: enter real quantities and see what's missing and its value
- **Order**: low-stock items grouped by supplier, with the order message pre-filled in WhatsApp
- **Recipes**: ingredients per serving, cost from current purchase prices, selling price and margin %
- **Weekly report**: purchases by supplier, waste by reason, most wasted products, stock count gaps; print or send on WhatsApp
- **Dashboard**: low-stock alerts, stock value, waste this week, latest movements
- **Install on a phone** (PWA) and **read-only offline mode**: pages you opened stay readable without connection
- **Appearance**: light by default, with dark or automatic mode per device; team color (6 tested presets) and business logo set by the owner
- **3 languages**: `/fr` (default), `/en`, `/ar`, with full RTL layout for Arabic

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions) + TypeScript
- [Supabase](https://supabase.com) (Postgres, Auth, row-level security)
- [next-intl](https://next-intl.dev) for translations
- Tailwind CSS 4

## Getting started

1. **Create a Supabase project** at <https://supabase.com> (free tier is fine).
2. **Create the database**: in Supabase, open *SQL Editor* and run, in order:
   - [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   - [`supabase/migrations/0002_team_recipes.sql`](supabase/migrations/0002_team_recipes.sql)
   - [`supabase/migrations/0003_branding.sql`](supabase/migrations/0003_branding.sql) (team color and logo)
3. **Configure the app**: copy `.env.example` to `.env.local` and fill in the values from
   *Project Settings → API*:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
4. **Password reset links**: in Supabase, *Authentication → URL Configuration*, add
   `http://localhost:3000/**` (and later your production URL, e.g. `https://your-app.vercel.app/**`)
   to *Redirect URLs*.
5. **Run it**:
   ```
   npm install
   npm run dev
   ```
   Open <http://localhost:3000>. It redirects to `/fr`.

> For quick local testing, you can turn off *Confirm email* in Supabase under
> *Authentication → Sign In / Providers → Email*, so new accounts can log in right away.

## Deploy on Vercel

1. Sign in at <https://vercel.com> with GitHub and click **Add New → Project**.
2. Import the `neptus-food` repository (framework: Next.js, no other settings needed).
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (same values as `.env.local`), then **Deploy**.
4. In Supabase, *Authentication → URL Configuration*: set **Site URL** to the Vercel URL and add
   `https://<your-app>.vercel.app/**` to **Redirect URLs**.

Every push to `main` then redeploys automatically.

## Project structure

```
messages/            fr.json, en.json, ar.json (all UI text)
supabase/migrations/ database schema and security policies
public/sw.js         service worker (offline reading, cache cleared on logout)
public/icons/        app icons for phones
src/proxy.ts         language routing + Supabase session refresh
src/i18n/            locales and RTL settings
src/lib/actions.ts   all server actions (forms)
src/lib/context.ts   current user, business and stock helpers
src/lib/recipes.ts   recipe cost and margin
src/app/manifest.ts  install-on-phone settings
src/app/[locale]/    pages: login, forgot, reset-password, auth/callback, onboarding,
                     dashboard, products, suppliers, stock-in, waste, count, order,
                     recipes, report, settings
```

## How stock works

Every change is a row in `stock_movements` (`in`, `waste`, `adjust`).
Current stock is the sum of all movements, shown by the `product_stock` view,
so you always have the full history.

## Next steps

- Saving changes offline (queue and send when back online)
- Deduct recipe ingredients from stock when dishes are sold (POS link)
- Weekly report sent automatically by email
- Multi-branch
