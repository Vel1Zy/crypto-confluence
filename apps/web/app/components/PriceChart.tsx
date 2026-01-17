"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Decimal } from "@prisma/client/runtime/library";

interface PriceDataPoint {
  timestamp: Date;
  price: Decimal;
}

interface PriceChartProps {
  data: PriceDataPoint[];
  symbol: string;
}

export function PriceChart({ data, symbol }: PriceChartProps) {
  const chartData = data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    price: Number(point.price),
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-muted-foreground">
        No data available for {symbol}
      </div>
    );
  }

  const prices = chartData.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const padding = (maxPrice - minPrice) * 0.1 || maxPrice * 0.01;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={chartData}>
        <XAxis
          dataKey="time"
          stroke="#a3a3a3"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#a3a3a3"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          domain={[minPrice - padding, maxPrice + padding]}
          tickFormatter={(value) =>
            new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
              notation: "compact",
            }).format(value)
          }
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#0f0f0f",
            border: "1px solid #262626",
            borderRadius: "6px",
          }}
          labelStyle={{ color: "#a3a3a3" }}
          formatter={(value: number) => [
            new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
            }).format(value),
            "Price",
          ]}
        />
        <Line
          type="monotone"
          dataKey="price"
          stroke="#22c55e"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
