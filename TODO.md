# Project Todo List

## Phase 1: Infrastructure & Database (The Foundation)

- [x] Initialize Turborepo (Web + Worker)
- [x] Configure shared TypeScript packages
- [ ] **Database Setup**
  - [ ] Install Prisma & Supabase CLI
  - [ ] Define `Asset` model (Symbol, Name, Logo)
  - [ ] Define `MarketSnapshot` model (Price, Funding, Open Interest)
  - [ ] Create initial migration
  - [ ] Seed DB with initial assets (BTC, ETH, SOL)

## Phase 2: The Worker Service (The Backend Logic)

- [ ] **Binance Integration**
  - [ ] Create `fetcher.ts` to hit Binance Futures API (Premium Index endpoint)
  - [ ] Type the API responses strictly
- [ ] **Ingestion Engine**
  - [ ] Set up `node-cron` to trigger every 1 minute
  - [ ] Write logic to upsert `Asset` data
  - [ ] Write logic to append `MarketSnapshot` records
  - [ ] Add error handling (API timeout, rate limits)
  - [ ] Add logging

## Phase 3: The Dashboard (The Frontend)

- [ ] **UI Shell**
  - [ ] Install Shadcn/UI (Card, Button, Table, Badge)
  - [ ] Create the main Dashboard Layout (Sidebar + Header)
- [ ] **Data Visualization**
  - [ ] Create `AssetTable` component (Live 24h change)
  - [ ] Implement `PriceChart` using Recharts (Line Chart)
  - [ ] Overlay Funding Rate as Bar Chart on Price Line Chart (The "Confluence" View)
- [ ] **Market Health Indicators**
  - [ ] Create "Squeeze Warning" Badge logic (If Price > MA && Funding < 0)
  - [ ] Build "Long/Short Ratio" Gauge

## Phase 4: Production & Polish

- [ ] **Optimization**
  - [ ] Implement caching for hot data
  - [ ] Optimize database indexes on `timestamp` column
- [ ] **Deployment**
  - [ ] Deploy DB to Supabase Cloud
  - [ ] Deploy Web to Vercel
  - [ ] Deploy Worker to Railway (or Vercel Cron Jobs)
  - [ ] Run `prisma migrate deploy` in production
