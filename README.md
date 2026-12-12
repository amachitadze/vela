# Vela

**Compare supermarket prices, build the cheapest basket.**
Live demo: [vela.avma.ge](https://vela.avma.ge)

Vela is a progressive web app where shoppers compare product prices across supermarkets, and stores keep their own prices, offers and pages up to date. The first market is Spain (€; Mercadona, Lidl, Carrefour, Dia, Alcampo). Country, currency and stores are data, not code, so other markets can be added later.

> **Demo stage.** Product data is partly real (Open Food Facts) and partly illustrative. Many prices are indicative, not real shelf prices, and demo accounts are public on purpose. Payment and delivery are simulated.

## What it does

**For shoppers**
- Search products and see each store's price side by side
- Shopping lists, saved lists ("My Lists"), favourites, price history
- Share a list by link or QR code, optionally for collaborative editing; export as CSV / JSON, import JSON, print or save as a clean PDF
- Recipes, offers, nearby stores, loyalty cards, cashback receipts and rewards
- Orders (self-purchase, pickup, delivery) with status tracking

**For stores (partner accounts)**
- Manage only their own store's prices, offers, store page, posts and leaflets
- Promote products with campaigns and plans

**For the team (super admin)**
- All stores, products and prices, account management, a full activity log

Subscriptions (free / plus / pro) and a platform presentation page (`/platform`) are also included.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · shadcn/ui + Radix · Zustand · react-hook-form + zod · Neon Postgres (`@neondatabase/serverless`) · deployed on Vercel.

## Getting started

Requirements: Node.js 22 or newer, npm.

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Other commands:

```bash
npm run build       # production build
npm run typecheck   # TypeScript check, must report 0 errors
```

There is no automated test suite yet; changes are checked with `typecheck`, `build` and a manual pass on mobile (375 px) and desktop.

### Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `SESSION_SECRET` | Signs the session cookie (at least 32 characters) |
| `THEMEALDB_KEY` | Recipe import from TheMealDB |

Never commit real values. Use a separate database for local work when you can.

### Database

The schema lives in [`db/schema.sql`](db/schema.sql) and is safe to re-run:

```bash
node scripts/db-setup.mjs
```

Other helpers in [`scripts/`](scripts) create admin accounts, seed demo users, products, offers and store content.

## Project layout

| Path | What is there |
|---|---|
| `app/` | Pages and `app/api/*` route handlers |
| `components/` | UI components (`ui/` = shadcn, `admin/`, `partner/`, `platform/`) |
| `lib/` | State stores, server code (`lib/server`), translations, helpers |
| `db/` | Database schema |
| `docs/` | Project status, admin guide, research, UX and business documents |
| `.claude/agents/` | Specialist agent definitions used during development |

## Deployment

Pushing to GitHub deploys to Vercel: every branch gets a preview URL, and merging to `main` updates production at vela.avma.ge. CI (`.github/workflows/ci.yml`) runs install, build and type check.

## Project documents

- [`docs/STATUS.md`](docs/STATUS.md): current status, decisions, open questions (in Georgian)
- [`docs/admin-guide.md`](docs/admin-guide.md): roles, accounts and admin tasks (in Georgian)
- [`CLAUDE.md`](CLAUDE.md): working rules for the team and the AI assistants
