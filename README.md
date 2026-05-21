# Atelier

Truck workshop operations app for one workshop, built with Next.js, TypeScript, Tailwind, and Prisma.

## Product scope

- clients
- vehicles
- suppliers
- parts stock
- purchase orders
- delivery notes
- repair orders
- invoices derived from repair orders
- customer receipts
- supplier payments
- operational reports

This project handles workshop accounting only. It does not implement full company accounting.

## Visual identity

The visual identity is locked in `DESIGN.md` and must remain consistent throughout the app.

## Key docs

- `DESIGN.md`
- `ARCHITECTURE.md`
- `IMPLEMENTATION_CHECKLIST.md`
- `prisma/schema.prisma`

## Commands

```bash
pnpm dev
pnpm lint
pnpm db:generate
pnpm db:push
pnpm db:seed
```

## Local setup

1. Copy `.env.example` to `.env`
2. Set `DATABASE_URL`
3. Run `pnpm db:generate`
4. Run `pnpm db:push`
5. Run `pnpm db:seed`
6. Run `pnpm dev`

For production-style database deploys, also use:

```bash
pnpm db:migrate:deploy
```

## Login

If the database is not configured, use the fallback credentials:

```text
Email: owner@atelier.local
Password: atelier123
```

If the database is configured and seeded, the same credentials are used for the seeded owner account unless `DEFAULT_LOGIN_PASSWORD` is changed before `pnpm db:seed`.

## Hybrid data mode

The app currently supports two read modes:

1. Seeded fallback mode
   No database configured, the app uses the in-file workshop demo dataset so the UI remains usable.
2. Prisma-backed mode
   When `DATABASE_URL` is configured and reachable, reference screens use real Prisma queries.

The first real mutation implemented is `clients/nouveau`.

## Hosted test recommendation

Recommended stack for live testing:

1. Vercel for the Next.js app
2. Supabase for Postgres

For a full deployment walkthrough, see `SUPABASE_VERCEL_SETUP.md`.

## Build rules

- Service lines are fixed service amounts, never labor-hour estimates.
- Stock is movement-based.
- Repair orders generate invoices once.
- All amounts are in `DHs`.
- Desktop-first density is intentional.
