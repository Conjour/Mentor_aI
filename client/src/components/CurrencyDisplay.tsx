import { Coins } from "lucide-react";

interface CurrencyDisplayProps {
  amount: number;
}

export function CurrencyDisplay({ amount }: CurrencyDisplayProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-chart-4/10 border border-chart-4/20">
      <Coins className="h-4 w-4 text-chart-4" />
      <span className="font-mono font-semibold text-chart-4">{amount.toLocaleString()}</span>
    </div>
  );
}
