import type {
  BinancePremiumIndex,
  BinanceOpenInterest,
  MarketData,
} from "./types/binance.js";

const BINANCE_FUTURES_BASE = "https://fapi.binance.com";
const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT"];

async function fetchPremiumIndex(
  symbol: string
): Promise<BinancePremiumIndex | null> {
  try {
    const response = await fetch(
      `${BINANCE_FUTURES_BASE}/fapi/v1/premiumIndex?symbol=${symbol}`
    );
    if (!response.ok) {
      console.error(`Failed to fetch premium index for ${symbol}`);
      return null;
    }
    return response.json();
  } catch (error) {
    console.error(`Error fetching premium index for ${symbol}:`, error);
    return null;
  }
}

async function fetchOpenInterest(
  symbol: string
): Promise<BinanceOpenInterest | null> {
  try {
    const response = await fetch(
      `${BINANCE_FUTURES_BASE}/fapi/v1/openInterest?symbol=${symbol}`
    );
    if (!response.ok) {
      console.error(`Failed to fetch open interest for ${symbol}`);
      return null;
    }
    return response.json();
  } catch (error) {
    console.error(`Error fetching open interest for ${symbol}:`, error);
    return null;
  }
}

export async function fetchMarketData(symbol: string): Promise<MarketData | null> {
  const [premiumIndex, openInterest] = await Promise.all([
    fetchPremiumIndex(symbol),
    fetchOpenInterest(symbol),
  ]);

  if (!premiumIndex || !openInterest) {
    return null;
  }

  return {
    symbol,
    price: premiumIndex.markPrice,
    fundingRate: premiumIndex.lastFundingRate,
    openInterest: openInterest.openInterest,
    timestamp: new Date(),
  };
}

export async function fetchAllMarketData(): Promise<MarketData[]> {
  const results = await Promise.all(SYMBOLS.map(fetchMarketData));
  return results.filter((data): data is MarketData => data !== null);
}

export { SYMBOLS };
