import { db } from "@crypto-confluence/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AssetTable } from "./components/AssetTable";
import { PriceChart } from "./components/PriceChart";
import { FundingRatesTable } from "./components/FundingRatesTable";

export const dynamic = "force-dynamic";

async function getAssetsWithLatestSnapshot() {
  const assets = await db.asset.findMany({
    include: {
      snapshots: {
        orderBy: { timestamp: "desc" },
        take: 1,
      },
    },
  });

  return assets.map((asset) => ({
    id: asset.id,
    symbol: asset.symbol,
    name: asset.name,
    latestSnapshot: asset.snapshots[0] || null,
  }));
}

async function getPriceHistory(symbol: string, limit: number = 60) {
  const asset = await db.asset.findUnique({
    where: { symbol },
  });

  if (!asset) return [];

  const snapshots = await db.marketSnapshot.findMany({
    where: { assetId: asset.id },
    orderBy: { timestamp: "asc" },
    take: limit,
    select: {
      price: true,
      timestamp: true,
    },
  });

  return snapshots;
}

async function getFundingRatesData() {
  const assets = await db.asset.findMany({
    include: {
      snapshots: {
        orderBy: { timestamp: "desc" },
        take: 1,
      },
    },
  });

  return assets
    .filter((asset) => asset.snapshots[0])
    .map((asset) => ({
      symbol: asset.symbol,
      name: asset.name,
      fundingRate: asset.snapshots[0]!.fundingRate,
      timestamp: asset.snapshots[0]!.timestamp,
    }));
}

export default async function DashboardPage() {
  const [assets, btcPriceHistory, fundingRates] = await Promise.all([
    getAssetsWithLatestSnapshot(),
    getPriceHistory("BTCUSDT"),
    getFundingRatesData(),
  ]);

  const hasData = assets.some((a) => a.latestSnapshot);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Market Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time crypto market health metrics
        </p>
      </div>

      {!hasData && (
        <Card>
          <CardContent className="py-10">
            <div className="text-center">
              <p className="text-lg font-medium">No market data yet</p>
              <p className="text-sm text-muted-foreground">
                Start the worker service to begin collecting data
              </p>
              <code className="mt-2 block text-sm text-muted-foreground">
                pnpm --filter @crypto-confluence/worker dev
              </code>
            </div>
          </CardContent>
        </Card>
      )}

      {hasData && (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Market Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <AssetTable assets={assets} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>BTC Price (Last Hour)</CardTitle>
              </CardHeader>
              <CardContent>
                <PriceChart data={btcPriceHistory} symbol="BTCUSDT" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Funding Rates</CardTitle>
            </CardHeader>
            <CardContent>
              <FundingRatesTable data={fundingRates} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
