# Project Onboarding: Crypto Confluence

Welcome to the **Crypto Confluence** engineering team. This document outlines the architectural decisions, domain concepts, and development workflows required to contribute to this project.

## The Core Mission

We do not just display prices. We display **Market Health**.

Our goal is to visualize the _correlation_ between three distinct data points to predict volatility:

1. **Price:** The current value of the asset.
2. **Open Interest (OI):** The total amount of outstanding derivative contracts. High OI = High Volatility potential.
3. **Funding Rate:** The cost of holding a position. Negative Funding = Bearish Sentiment.

### The "Confluence" Theory

| Condition                              | Signal              | Implication                        |
| -------------------------------------- | ------------------- | ---------------------------------- |
| Price Rising + Funding Negative        | **Short Squeeze**   | Shorts are paying longs, panic buy |
| Price Falling + Funding Positive       | **Long Liquidation**| Longs are paying shorts, cascade   |
| High OI + Price at Resistance          | **Volatility Spike**| Large positions will unwind        |

## Architecture Overview

We use a **Monorepo** structure managed by Turborepo to ensure strict separation of concerns.

```
crypto-confluence/
├── apps/
│   ├── web/          # Next.js 15 dashboard
│   └── worker/       # Background data ingestion service
└── packages/
    └── database/     # Shared Prisma schema and client
```

### 1. `apps/worker` (The Heartbeat)

| Aspect         | Detail                                              |
| -------------- | --------------------------------------------------- |
| Role           | Autonomous background service                       |
| Responsibility | Fetches data from Binance Futures API every 60 seconds |
| Tech           | Node.js, TypeScript, Cron                           |

**Why separate?** Next.js is serverless/ephemeral. We need a persistent process to ensure data continuity without user interaction.

### 2. `apps/web` (The Face)

| Aspect         | Detail                                              |
| -------------- | --------------------------------------------------- |
| Role           | User-facing dashboard                               |
| Responsibility | Visualizes the data stored by the worker            |
| Tech           | Next.js 15 (App Router), Recharts, Shadcn/UI        |

**Data Access:** Reads directly from the DB via Server Components. No internal API layer is needed.

### 3. `packages/database` (The Source of Truth)

| Aspect         | Detail                                              |
| -------------- | --------------------------------------------------- |
| Role           | Shared library                                      |
| Responsibility | Exports the `PrismaClient` and types                |

Ensures the _Worker_ and _Web_ app share the exact same data definitions.

## The Data Flow

```
[Binance Futures API]
        ↓
    (1) Fetch every 60s
        ↓
[apps/worker] → Normalize → [Prisma] → [Supabase/Postgres]
                                              ↓
                                    (2) User loads page
                                              ↓
                            [apps/web Server Component] → [Prisma] → Query
                                              ↓
                                    (3) Render UI
                                              ↓
                                        [Browser]
```

## Database Migrations

We use Prisma Migrate for all schema changes:

```bash
# Development: Create and apply migrations
npx prisma migrate dev --name <migration_name>

# Production: Apply pending migrations
npx prisma migrate deploy
```

**Never use `db:push` in this project.** All schema changes must go through migrations.

## Setup Checklist

1. Clone repo
2. Run `npm install`
3. Start Docker (for local Supabase)
4. Run `supabase start`
5. Create `.env` in `packages/database` with `DATABASE_URL`
6. Run migrations: `npx prisma migrate dev`
7. Start dev server: `npm run dev`

## Key Domain Terms

| Term            | Definition                                                    |
| --------------- | ------------------------------------------------------------- |
| Funding Rate    | Periodic payment between longs and shorts (every 8h on Binance) |
| Open Interest   | Total value of outstanding derivative contracts               |
| Liquidation     | Forced closure of a position due to insufficient margin       |
| Squeeze         | Rapid price movement caused by forced position closures       |
| Premium Index   | The difference between perpetual price and spot price         |
