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

interface FundingRateData {
  symbol: string;
  name: string;
  fundingRate: Decimal;
  timestamp: Date;
}

interface FundingRatesTableProps {
  data: FundingRateData[];
}

function formatFundingRate(rate: Decimal): {
  text: string;
  variant: "positive" | "negative";
} {
  const num = Number(rate) * 100;
  const text = `${num >= 0 ? "+" : ""}${num.toFixed(4)}%`;
  return {
    text,
    variant: num >= 0 ? "positive" : "negative",
  };
}

function getSignalText(rate: Decimal): { text: string; description: string } {
  const num = Number(rate);
  if (num > 0.0001) {
    return {
      text: "Bullish",
      description: "Longs paying shorts - market is optimistic",
    };
  }
  if (num < -0.0001) {
    return {
      text: "Bearish",
      description: "Shorts paying longs - market is pessimistic",
    };
  }
  return {
    text: "Neutral",
    description: "Balanced sentiment",
  };
}

export function FundingRatesTable({ data }: FundingRatesTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Asset</TableHead>
          <TableHead className="text-right">Rate (8h)</TableHead>
          <TableHead className="text-right">Signal</TableHead>
          <TableHead className="text-right">Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item) => {
          const funding = formatFundingRate(item.fundingRate);
          const signal = getSignalText(item.fundingRate);
          return (
            <TableRow key={item.symbol}>
              <TableCell className="font-medium">
                <div className="flex flex-col">
                  <span>{item.symbol}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={funding.variant}>{funding.text}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex flex-col items-end">
                  <span className="text-sm">{signal.text}</span>
                  <span className="text-xs text-muted-foreground">
                    {signal.description}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right text-sm text-muted-foreground">
                {new Date(item.timestamp).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
