import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Decimal } from "@prisma/client/runtime/library";

interface AssetWithSnapshot {
  id: string;
  symbol: string;
  name: string;
  latestSnapshot?: {
    price: Decimal;
    fundingRate: Decimal;
    openInterest: Decimal;
    timestamp: Date;
  } | null;
}

interface AssetTableProps {
  assets: AssetWithSnapshot[];
}

function formatPrice(price: Decimal | undefined): string {
  if (!price) return "-";
  const num = Number(price);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function formatOpenInterest(oi: Decimal | undefined): string {
  if (!oi) return "-";
  const num = Number(oi);
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(2)}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2)}M`;
  }
  return num.toLocaleString();
}

function formatFundingRate(rate: Decimal | undefined): {
  text: string;
  variant: "positive" | "negative" | "secondary";
} {
  if (!rate) return { text: "-", variant: "secondary" };
  const num = Number(rate) * 100;
  const text = `${num >= 0 ? "+" : ""}${num.toFixed(4)}%`;
  return {
    text,
    variant: num >= 0 ? "positive" : "negative",
  };
}

export function AssetTable({ assets }: AssetTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Funding Rate</TableHead>
          <TableHead className="text-right">Open Interest</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset) => {
          const funding = formatFundingRate(asset.latestSnapshot?.fundingRate);
          return (
            <TableRow key={asset.id}>
              <TableCell className="font-medium">
                <div className="flex flex-col">
                  <span>{asset.symbol}</span>
                  <span className="text-xs text-muted-foreground">
                    {asset.name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatPrice(asset.latestSnapshot?.price)}
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={funding.variant}>{funding.text}</Badge>
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatOpenInterest(asset.latestSnapshot?.openInterest)}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
