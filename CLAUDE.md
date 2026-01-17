# CLAUDE.md

This file provides context for Claude Code when working on this repository.

## Core Principles

1. **Start simple, stay simple** - Always choose the simplest solution that works
2. **No unnecessary abstractions** - Don't add layers until absolutely needed
3. **Minimal dependencies** - Question every new package before adding

## Important Rules

- **NEVER run database commands** - the user will handle all Prisma/database operations manually
- **NEVER run destructive commands** without explicit user approval
- **Prefer Server Actions over API routes** - no tRPC, no REST APIs for internal use
- **No over-engineering** - if it works with 10 lines, don't write 50

## Database Migration Policy

**Always use Prisma Migrate. Never use `db:push`.**

| Command | Environment | Purpose |
|---------|-------------|---------|
| `prisma migrate dev --name <name>` | Development | Create and apply migrations |
| `prisma migrate deploy` | Production | Apply pending migrations |
| `prisma generate` | Both | Regenerate Prisma Client after schema changes |

**Forbidden commands:**
- `prisma db push` - Bypasses migration history
- `prisma db pull` - Can overwrite local schema
- `prisma migrate reset` - Destructive without explicit approval

Schema location: `packages/database/prisma/schema.prisma`

## Project Overview

Crypto Confluence is a real-time market health dashboard that aggregates Price, Funding Rates, and Open Interest to predict crypto market volatility.

## Architecture

```
crypto-confluence/
├── apps/
│   ├── web/          # Next.js 15 dashboard (App Router, Server Components)
│   └── worker/       # Node.js background service for data ingestion
├── packages/
│   └── database/     # Shared Prisma schema and client
├── turbo.json
└── package.json
```

## Tech Stack

- **Monorepo**: Turborepo
- **Frontend**: Next.js 15 (App Router, Server Components, Server Actions)
- **Backend Worker**: Node.js + TypeScript
- **Database**: Supabase (PostgreSQL)
- **ORM**: Prisma
- **UI**: Shadcn/UI + Tailwind CSS
- **Charts**: Recharts

## Data Flow Pattern

```
[Binance API] → [Worker] → [Prisma] → [Supabase DB]
                                            ↓
[Browser] ← [Server Component] ← [Server Action] ← [Prisma]
```

- **Worker**: Fetches external data, writes to DB
- **Web**: Reads from DB using Server Actions, no API layer needed

## Server Actions Pattern

Always use Server Actions for data operations. No API routes, no tRPC.

### File Structure

```
apps/web/app/
├── actions/
│   ├── market.ts      # Market data actions
│   └── analytics.ts   # Analytics actions
├── (dashboard)/
│   └── page.tsx       # Uses actions directly
└── layout.tsx
```

### Reading Data (Server Components)

For read-only operations in Server Components, query Prisma directly:

```typescript
// apps/web/app/(dashboard)/page.tsx
import { db } from "@crypto-confluence/database";

export default async function DashboardPage() {
  const latestData = await db.marketData.findFirst({
    where: { symbol: "BTCUSDT" },
    orderBy: { timestamp: "desc" },
  });

  return <Dashboard data={latestData} />;
}
```

### Reading Data (Client Components)

For client components that need data, pass it down from Server Components:

```typescript
// Server Component (page.tsx)
export default async function Page() {
  const data = await db.marketData.findMany();
  return <ClientChart data={data} />; // Pass as props
}

// Client Component
"use client";
export function ClientChart({ data }: { data: MarketData[] }) {
  // Use the data passed from server
}
```

### Mutations (Server Actions)

Use Server Actions for writes and mutations:

```typescript
// apps/web/app/actions/market.ts
"use server";

import { db } from "@crypto-confluence/database";
import { revalidatePath } from "next/cache";

export async function addWatchlistItem(symbol: string) {
  await db.watchlist.create({
    data: { symbol },
  });
  revalidatePath("/dashboard");
}
```

### Using Actions in Client Components

```typescript
"use client";

import { addWatchlistItem } from "@/app/actions/market";

export function AddSymbolButton({ symbol }: { symbol: string }) {
  return (
    <button onClick={() => addWatchlistItem(symbol)}>Add to Watchlist</button>
  );
}
```

### Key Rules

1. **Server Components** - Query Prisma directly, no action needed
2. **Client Components reading data** - Receive data as props from parent Server Component
3. **Client Components mutating data** - Call Server Actions
4. **Always revalidate** - Use `revalidatePath()` after mutations
5. **No API routes** - Server Actions replace the need for `/api/*` routes

## Key Concepts

### Market Health Metrics

- **Price Action** - Current market price movement
- **Open Interest** - Total outstanding derivative contracts (the "fuel")
- **Funding Rates** - Long/short sentiment indicator

### Trading Signals

- Rising Price + Negative Funding = Bullish Squeeze potential
- Falling Price + Positive Funding = Bearish Cascade potential

## Code Style

- TypeScript strict mode
- Use `@/` prefix for imports in Next.js
- Keep functions small and focused
- No comments for obvious code - code should be self-documenting
