# Crypto Confluence

> A real-time market health dashboard that aggregates Price, Funding Rates, and Open Interest to predict market volatility.

## The Problem

Most crypto traders lose money because they look at **Price** in isolation. To predict a "Short Squeeze" or a "Long Liquidation Cascade," you need to cross-reference three disparate data points:

| Metric | Role |
|--------|------|
| **Price Action** | The "What" |
| **Open Interest** | The "Fuel" |
| **Funding Rates** | The "Sentiment" |

**Crypto Confluence** solves this by aggregating these metrics into a single "Market Health" view, allowing traders to spot anomalies (e.g., Rising Price + Negative Funding = **Bullish Squeeze**) instantly.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Monorepo | [Turborepo](https://turbo.build/) |
| Frontend | [Next.js 15](https://nextjs.org/) (App Router, Server Components) |
| Backend Worker | Node.js + TypeScript |
| Database | [Supabase](https://supabase.com/) (PostgreSQL) |
| ORM | [Prisma](https://www.prisma.io/) |
| UI | Shadcn/UI + Tailwind CSS |
| Charts | Recharts |

## Architecture

```mermaid
graph TD
    A[External Exchanges<br/>Binance Futures API] -->|Fetch every 1m| B(Worker Service)
    B -->|Normalize Data| C{Prisma ORM}
    C -->|Write| D[(Supabase / Postgres)]
    E[Next.js Client] -->|Read Cached Data| D
```

### Monorepo Structure

```
crypto-confluence/
├── apps/
│   ├── web/          # Next.js dashboard
│   └── worker/       # Background data ingestion service
└── packages/
    └── database/     # Shared Prisma schema and client
```

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for local Supabase)
- Supabase CLI

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/crypto-confluence.git
cd crypto-confluence

# Install dependencies
npm install

# Start local Supabase
supabase start
```

### Configuration

Create a `.env` file in `packages/database`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:54322/postgres"
```

### Run

```bash
# Sync database schema
npx turbo run db:push

# Start the development server (web + worker)
npm run dev
```

The dashboard will be available at `http://localhost:3000`.

## Roadmap

- [x] Turborepo & Monorepo Setup
- [x] Database Schema Design (Time-series optimization)
- [ ] Worker: Binance Futures WebSocket Integration
- [ ] UI: Real-time Funding Rate Heatmap
- [ ] Analytics: "Squeeze Probability" Algorithm

## Author

**[Your Name]**

- [LinkedIn](https://linkedin.com/in/adriel-ichwan))