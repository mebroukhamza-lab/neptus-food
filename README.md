# Neptus Food

**Maîtrisez votre stock, réduisez vos pertes.** Stock management for cafés and restaurants, in French, English and Arabic (right-to-left).

## Features (MVP)

- **Login / signup** with email and password (Supabase Auth)
- **Onboarding**: create your café or restaurant
- **Products**: units, minimum stock, purchase price, supplier, plus one-click starter packs for cafés and for restaurants
- **Suppliers** with WhatsApp numbers
- **Deliveries (stock in)**: updates stock and the latest purchase price
- **Waste**: with reasons (expired, spoiled, broken, staff, other) and the weekly loss in MAD
- **Stock count**: enter real quantities and see what's missing and its value
- **Order**: low-stock items grouped by supplier, with the order message pre-filled in WhatsApp
- **Dashboard**: low-stock alerts, stock value, waste this week, latest movements
- **3 languages**: `/fr`, `/en`, `/ar`, with full RTL layout for Arabic

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions) + TypeScript
- [Supabase](https://supabase.com) (Postgres, Auth, row-level security)
- [next-intl](https://next-intl.dev) for translations
- Tailwind CSS 4

## Getting started

1. **Create a Supabase project** at <https://supabase.com> (free tier is fine).
2. **Create the database**: in Supabase, open *SQL Editor*, paste the contents of
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it.
3. **Configure the app**: copy `.env.example` to `.env.local` and fill in the values from
   *Project Settings → API*:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
4. **Run it**:
   ```
   npm install
   npm run dev
   ```
   Open <http://localhost:3000>. It redirects to `/fr`.

> For quick local testing, you can turn off *Confirm email* in Supabase under
> *Authentication → Sign In / Providers → Email*, so new accounts can log in right away.

## Project structure

```
messages/            fr.json, en.json, ar.json (all UI text)
supabase/migrations/ database schema and security policies
src/proxy.ts         language routing + Supabase session refresh
src/i18n/            locales and RTL settings
src/lib/actions.ts   all server actions (forms)
src/lib/context.ts   current user, business and stock helpers
src/app/[locale]/    pages: login, onboarding, dashboard, products, suppliers,
                     stock-in, waste, count, order
```

## How stock works

Every change is a row in `stock_movements` (`in`, `waste`, `adjust`).
Current stock is the sum of all movements, shown by the `product_stock` view,
so you always have the full history.

## Next steps

- Offline mode (PWA + local queue)
- Recipes and cost per menu item
- Weekly report by email
- Multi-branch
