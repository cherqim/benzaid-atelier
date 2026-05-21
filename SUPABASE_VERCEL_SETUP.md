# Supabase + Vercel Setup

This is the recommended path to test the app live.

## Architecture

1. `Vercel` hosts the Next.js app
2. `Supabase Postgres` hosts the database
3. `Prisma` connects using pooled and direct URLs

## Why this setup

1. Fast to bring online
2. Managed Postgres with a strong dashboard
3. Works well with Prisma and Next.js
4. Good fit for this atelier app's current scale

## Required environment variables

Set these in Vercel and locally:

```text
DATABASE_URL
DIRECT_URL
AUTH_SECRET
DEFAULT_LOGIN_EMAIL
DEFAULT_LOGIN_PASSWORD
NEXT_PUBLIC_APP_NAME
NEXT_PUBLIC_WORKSHOP_NAME
NEXT_PUBLIC_CURRENCY
```

## Supabase connection guidance for Prisma

Use two URLs:

1. `DATABASE_URL`
   Runtime URL used by the app
2. `DIRECT_URL`
   Direct or session-mode URL used by Prisma for migrations

### Recommended shape

For serverless deployment on Vercel:

1. `DATABASE_URL`
   Use the Supavisor transaction pooler on port `6543`
   Add `?pgbouncer=true`
2. `DIRECT_URL`
   Use the direct or session-mode connection on port `5432`

Example pattern:

```text
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true&connect_timeout=30&pool_timeout=30"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?connect_timeout=30"
```

## Supabase project setup

1. Create a Supabase project
2. Go to the database connection settings
3. Copy:
   1. the pooled transaction URL for `DATABASE_URL`
   2. the direct/session URL for `DIRECT_URL`
4. Keep a note of the DB password

Optional but recommended for Prisma-heavy workflows:

1. Create a dedicated DB role for Prisma instead of using `postgres`
2. Grant it access to the `public` schema
3. If you use Prisma migrations with shadow DB behavior later, ensure the role is compatible with that workflow

## Local setup against Supabase

1. Copy `.env.example` to `.env`
2. Fill in Supabase `DATABASE_URL`
3. Fill in Supabase `DIRECT_URL`
4. Set `AUTH_SECRET`
5. Optionally set custom login credentials

Then run:

```bash
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

## Vercel setup

1. Import the repo into Vercel
2. Add all required environment variables
3. Ensure `DATABASE_URL` and `DIRECT_URL` are both present
4. Deploy

If you want to run schema migrations during deploy:

```bash
pnpm db:migrate:deploy
```

## First live test checklist

1. Open `/connexion`
2. Log in with the seeded owner credentials
3. Create a client
4. Create a supplier
5. Create a product
6. Create a purchase order
7. Create a repair order
8. Derive an invoice
9. Register a customer receipt
10. Register a supplier payment

## Seeded login

Unless overridden before `pnpm db:seed`:

```text
Email: owner@atelier.local
Password: atelier123
```

## Important caveats

1. Use pooled runtime URL for Vercel app traffic
2. Use direct/session URL for Prisma migrations
3. Do not expose database secrets in `NEXT_PUBLIC_*` variables
4. Keep `AUTH_SECRET` different in production
5. If the app cannot reach the DB, hybrid fallback reads will still render some pages, but real mutations will not persist

## Suggested next deploy step

After the first live test works, the next step should be replacing remaining fallback-heavy aggregates with DB-only production behavior.
