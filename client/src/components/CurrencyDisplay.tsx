import { Wallet, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

interface TokenBalance {
  balance: number;
  raw: string;
}

export function CurrencyDisplay() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: balance, isLoading } = useQuery<TokenBalance>({
    queryKey: ['/api/crypto/balance', user?.id],
    enabled: !!user?.id,
  });

  if (isLoading) {
    return (
      <Skeleton className="h-9 w-full" data-testid="skeleton-currency" />
    );
  }

  return (
    <div 
      onClick={() => setLocation('/crypto-wallet')}
      className="cursor-pointer hover-elevate active-elevate-2 rounded-lg transition-colors" 
      data-testid="button-crypto-wallet"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-purple-500/10 to-teal-500/10 border border-purple-500/20">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-purple-500" />
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">N+ICE Balance</span>
            <span className="font-mono font-semibold text-purple-500" data-testid="text-nice-balance">
              {(balance?.balance ?? 0).toLocaleString()}
            </span>
          </div>
        </div>
        <ExternalLink className="h-3 w-3 text-muted-foreground" />
      </div>
    </div>
  );
}
