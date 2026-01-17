import cron from "node-cron";
import { db } from "@crypto-confluence/database";
import { fetchAllMarketData, SYMBOLS } from "./fetcher.js";

async function ensureAssetsExist() {
  const assetData = [
    { symbol: "BTCUSDT", name: "Bitcoin" },
    { symbol: "ETHUSDT", name: "Ethereum" },
    { symbol: "SOLUSDT", name: "Solana" },
  ];

  for (const asset of assetData) {
    await db.asset.upsert({
      where: { symbol: asset.symbol },
      update: {},
      create: asset,
    });
  }
  console.log("Assets initialized");
}

async function ingestMarketData() {
  console.log(`[${new Date().toISOString()}] Fetching market data...`);

  const marketData = await fetchAllMarketData();

  if (marketData.length === 0) {
    console.error("No market data received");
    return;
  }

  for (const data of marketData) {
    const asset = await db.asset.findUnique({
      where: { symbol: data.symbol },
    });

    if (!asset) {
      console.error(`Asset not found: ${data.symbol}`);
      continue;
    }

    await db.marketSnapshot.create({
      data: {
        assetId: asset.id,
        price: data.price,
        fundingRate: data.fundingRate,
        openInterest: data.openInterest,
        timestamp: data.timestamp,
      },
    });

    console.log(
      `[${data.symbol}] Price: $${parseFloat(data.price).toFixed(2)}, ` +
        `Funding: ${(parseFloat(data.fundingRate) * 100).toFixed(4)}%, ` +
        `OI: ${parseFloat(data.openInterest).toFixed(2)}`
    );
  }

  console.log(`[${new Date().toISOString()}] Market data ingested successfully`);
}

async function main() {
  console.log("Starting Crypto Confluence Worker...");
  console.log(`Tracking symbols: ${SYMBOLS.join(", ")}`);

  await ensureAssetsExist();

  // Run immediately on start
  await ingestMarketData();

  // Schedule to run every minute
  cron.schedule("* * * * *", async () => {
    try {
      await ingestMarketData();
    } catch (error) {
      console.error("Error during market data ingestion:", error);
    }
  });

  console.log("Worker started. Fetching data every minute.");
}

main().catch(console.error);
