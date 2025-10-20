import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, TrendingUp, TrendingDown, Info, Award, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDistanceToNow } from "date-fns";

interface TokenBalance {
  balance: number;
  raw: string;
}

interface TokenStats {
  totalEarned: number;
  totalSpent: number;
  currentBalance: number;
  rawBalance: string;
}

interface TokenTransaction {
  id: string;
  transactionType: string;
  amountFormatted: number;
  balanceAfterFormatted: number;
  reason: string;
  createdAt: string;
  status: string;
}

interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  mintAddress: string;
  network: string;
}

interface RewardConfig {
  activityType: string;
  baseReward: number;
  minReward: number;
  maxReward: number;
  description: string;
}

export default function CryptoWallet() {
  const { user } = useAuth();

  const { data: tokenInfo } = useQuery<TokenInfo>({
    queryKey: ['/api/crypto/info'],
  });

  const { data: balance, isLoading: balanceLoading } = useQuery<TokenBalance>({
    queryKey: ['/api/crypto/balance', user?.id],
    enabled: !!user?.id,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<TokenStats>({
    queryKey: ['/api/crypto/stats', user?.id],
    enabled: !!user?.id,
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<TokenTransaction[]>({
    queryKey: ['/api/crypto/transactions', user?.id],
    enabled: !!user?.id,
  });

  const { data: rewards } = useQuery<RewardConfig[]>({
    queryKey: ['/api/crypto/rewards'],
  });

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-crypto-wallet">N+ICE Wallet</h1>
          <p className="text-muted-foreground">Your wellness rewards</p>
        </div>
        {tokenInfo && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" data-testid="badge-network">
              {tokenInfo.network}
            </Badge>
          </div>
        )}
      </div>

      {/* Balance Card */}
      <Card data-testid="card-token-balance">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5" />
                Your Balance
              </CardTitle>
              <CardDescription>Current N+ICE token balance</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {balanceLoading ? (
            <Skeleton className="h-16 w-32" />
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-5xl font-bold" data-testid="text-balance">
                  {balance?.balance?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {tokenInfo?.symbol || 'NICE'} tokens
                </p>
              </div>
              
              {tokenInfo && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Info className="h-3 w-3" />
                  <span>Mint: {tokenInfo.mintAddress.slice(0, 8)}...{tokenInfo.mintAddress.slice(-8)}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card data-testid="card-total-earned">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-earned">
                  {stats?.totalEarned?.toLocaleString() || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  Lifetime earnings
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-total-spent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-spent">
                  {stats?.totalSpent?.toLocaleString() || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  Lifetime spending
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Earning Opportunities */}
      <Card data-testid="card-earning-opportunities">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            How to Earn Tokens
          </CardTitle>
          <CardDescription>Complete wellness activities to earn N+ICE tokens</CardDescription>
        </CardHeader>
        <CardContent>
          {!rewards ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {rewards.slice(0, 8).map((reward) => (
                <div
                  key={reward.activityType}
                  className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                  data-testid={`reward-${reward.activityType}`}
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{reward.description}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {reward.activityType}
                    </p>
                  </div>
                  <Badge variant="outline" className="ml-2">
                    {reward.minReward === reward.maxReward
                      ? `${reward.baseReward}`
                      : `${reward.minReward}-${reward.maxReward}`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card data-testid="card-transaction-history">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Transaction History
          </CardTitle>
          <CardDescription>Recent token activity</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No transactions yet</p>
              <p className="text-sm mt-1">Start completing wellness activities to earn tokens!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                  data-testid={`transaction-${tx.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {tx.transactionType === 'earn' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className="font-medium text-sm">{tx.reason}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(tx.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.transactionType === 'earn' ? 'text-green-500' : 'text-red-500'}`}>
                      {tx.transactionType === 'earn' ? '+' : '-'}{tx.amountFormatted.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Balance: {tx.balanceAfterFormatted.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
