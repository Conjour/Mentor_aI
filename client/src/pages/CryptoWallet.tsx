import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, TrendingUp, TrendingDown, Info, Award, Trophy, Wallet, ExternalLink, CheckCircle2, AlertCircle, Send, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDistanceToNow } from "date-fns";
import { useSolanaWallet } from "@/hooks/useSolanaWallet";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  const { toast } = useToast();
  const { wallet, walletType, connecting, error, connect, disconnect, getInstalledWallets } = useSolanaWallet();
  
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [depositSignature, setDepositSignature] = useState("");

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

  const { data: rewards, isLoading: rewardsLoading } = useQuery<RewardConfig[]>({
    queryKey: ['/api/crypto/rewards'],
    enabled: !!user?.id,
  });

  const { data: walletStatus } = useQuery<{ registered: boolean; wallet: any }>({
    queryKey: ['/api/crypto/wallet/status'],
    enabled: !!user?.id,
  });

  const installedWallets = getInstalledWallets();

  const registerWalletMutation = useMutation({
    mutationFn: async (data: { walletAddress: string; walletType: string }) => {
      return await apiRequest('POST', '/api/crypto/wallet/register', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/wallet/status'] });
      toast({
        title: "Wallet Registered",
        description: "Your wallet has been securely registered",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "Failed to register wallet",
      });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (data: { destinationWallet: string; amount: number }) => {
      return await apiRequest('POST', '/api/crypto/withdraw', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/balance', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/transactions', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/stats', user?.id] });
      toast({
        title: "Withdrawal Successful",
        description: "Tokens have been sent to your external wallet",
      });
      setWithdrawOpen(false);
      setWithdrawAmount("");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Withdrawal Failed",
        description: error.message || "Failed to withdraw tokens",
      });
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (data: { transactionSignature: string }) => {
      return await apiRequest('POST', '/api/crypto/deposit', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/balance', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/transactions', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/stats', user?.id] });
      toast({
        title: "Deposit Successful",
        description: "Tokens have been added to your account",
      });
      setDepositOpen(false);
      setDepositSignature("");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Deposit Failed",
        description: error.message || "Failed to verify deposit",
      });
    },
  });

  const handleConnect = async (type: 'phantom' | 'solflare' | 'backpack') => {
    await connect(type);
    
    // Wait a moment for wallet state to update
    setTimeout(() => {
      if (wallet.publicKey && !error) {
        // Register the wallet with the backend
        registerWalletMutation.mutate({
          walletAddress: wallet.publicKey.toString(),
          walletType: type,
        });
        
        toast({
          title: "Wallet Connected",
          description: `Successfully connected to ${type}`,
        });
      }
    }, 100);
  };

  const handleDisconnect = async () => {
    await disconnect();
    toast({
      title: "Wallet Disconnected",
      description: "Your external wallet has been disconnected",
    });
  };

  const handleWithdraw = () => {
    if (!wallet.publicKey) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please connect your wallet first",
      });
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a valid amount",
      });
      return;
    }

    if (balance && amount > balance.balance) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Insufficient balance",
      });
      return;
    }

    withdrawMutation.mutate({
      destinationWallet: wallet.publicKey.toString(),
      amount,
    });
  };

  const handleDeposit = () => {
    if (!walletStatus?.registered) {
      toast({
        variant: "destructive",
        title: "Wallet Not Registered",
        description: "Please connect and register your wallet first",
      });
      return;
    }

    if (!depositSignature.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a transaction signature",
      });
      return;
    }

    depositMutation.mutate({
      transactionSignature: depositSignature,
    });
  };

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

      {/* External Wallet Connection */}
      <Card data-testid="card-external-wallet">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Connect External Wallet
              </CardTitle>
              <CardDescription>Link your Phantom, Solflare, or Backpack wallet</CardDescription>
            </div>
            {wallet.isConnected && (
              <Badge variant="outline" className="gap-1" data-testid="badge-wallet-connected">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                Connected
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg" data-testid="alert-wallet-error">
              <AlertCircle className="h-4 w-4 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {wallet.isConnected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm capitalize">{walletType} Wallet</p>
                    <p className="text-xs text-muted-foreground font-mono" data-testid="text-wallet-address">
                      {wallet.publicKey?.toString().slice(0, 8)}...{wallet.publicKey?.toString().slice(-8)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`https://explorer.solana.com/address/${wallet.publicKey?.toString()}?cluster=devnet`, '_blank')}
                  data-testid="button-view-explorer"
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Explorer
                </Button>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-2">
                <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="default"
                      data-testid="button-open-withdraw"
                      className="flex items-center gap-2"
                    >
                      <Send className="h-4 w-4" />
                      Withdraw
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="dialog-withdraw">
                    <DialogHeader>
                      <DialogTitle>Withdraw Tokens</DialogTitle>
                      <DialogDescription>
                        Transfer N+ICE tokens from MentoraI to your connected wallet
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Destination Wallet</Label>
                        <Input
                          value={wallet.publicKey?.toString() || ''}
                          readOnly
                          className="font-mono text-xs"
                          data-testid="input-destination-wallet"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="withdraw-amount">Amount</Label>
                        <Input
                          id="withdraw-amount"
                          type="number"
                          placeholder="Enter amount"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          data-testid="input-withdraw-amount"
                        />
                        <p className="text-xs text-muted-foreground">
                          Available: {balance?.balance.toLocaleString() || 0} NICE
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setWithdrawOpen(false)}
                        disabled={withdrawMutation.isPending}
                        data-testid="button-cancel-withdraw"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleWithdraw}
                        disabled={withdrawMutation.isPending}
                        data-testid="button-confirm-withdraw"
                      >
                        {withdrawMutation.isPending ? 'Processing...' : 'Withdraw'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      data-testid="button-open-deposit"
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Deposit
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="dialog-deposit">
                    <DialogHeader>
                      <DialogTitle>Deposit Tokens</DialogTitle>
                      <DialogDescription>
                        Verify a token transfer from your wallet to MentoraI
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="p-3 bg-muted/50 rounded-lg text-sm">
                        <p className="font-medium mb-2">How to deposit:</p>
                        <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                          <li>Send NICE tokens to the platform wallet</li>
                          <li>Copy the transaction signature</li>
                          <li>Paste it below to verify</li>
                        </ol>
                      </div>
                      <div className="space-y-2">
                        <Label>Platform Wallet</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            value={tokenInfo?.mintAddress.slice(0, 44) || ''}
                            readOnly
                            className="font-mono text-xs"
                            data-testid="input-platform-wallet"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (tokenInfo?.mintAddress) {
                                navigator.clipboard.writeText(tokenInfo.mintAddress);
                                toast({ title: "Copied to clipboard" });
                              }
                            }}
                            data-testid="button-copy-platform-wallet"
                          >
                            Copy
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="deposit-signature">Transaction Signature</Label>
                        <Input
                          id="deposit-signature"
                          placeholder="Paste transaction signature"
                          value={depositSignature}
                          onChange={(e) => setDepositSignature(e.target.value)}
                          data-testid="input-deposit-signature"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setDepositOpen(false)}
                        disabled={depositMutation.isPending}
                        data-testid="button-cancel-deposit"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleDeposit}
                        disabled={depositMutation.isPending}
                        data-testid="button-confirm-deposit"
                      >
                        {depositMutation.isPending ? 'Verifying...' : 'Verify Deposit'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleDisconnect}
                data-testid="button-disconnect-wallet"
                className="w-full"
              >
                Disconnect Wallet
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Connect your Solana wallet to transfer N+ICE tokens to and from your external wallet.
              </p>

              {installedWallets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {installedWallets.includes('phantom') && (
                    <Button
                      onClick={() => handleConnect('phantom')}
                      disabled={connecting}
                      data-testid="button-connect-phantom"
                      className="flex items-center gap-2"
                    >
                      <Wallet className="h-4 w-4" />
                      {connecting ? 'Connecting...' : 'Phantom'}
                    </Button>
                  )}
                  {installedWallets.includes('solflare') && (
                    <Button
                      onClick={() => handleConnect('solflare')}
                      disabled={connecting}
                      data-testid="button-connect-solflare"
                      className="flex items-center gap-2"
                    >
                      <Wallet className="h-4 w-4" />
                      {connecting ? 'Connecting...' : 'Solflare'}
                    </Button>
                  )}
                  {installedWallets.includes('backpack') && (
                    <Button
                      onClick={() => handleConnect('backpack')}
                      disabled={connecting}
                      data-testid="button-connect-backpack"
                      className="flex items-center gap-2"
                    >
                      <Wallet className="h-4 w-4" />
                      {connecting ? 'Connecting...' : 'Backpack'}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="p-4 border border-dashed rounded-lg text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                    No Solana wallet detected. Install one of these browser extensions:
                  </p>
                  <div className="flex flex-col gap-2 items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('https://phantom.app/', '_blank')}
                      data-testid="button-install-phantom"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Install Phantom
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('https://solflare.com/', '_blank')}
                      data-testid="button-install-solflare"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Install Solflare
                    </Button>
                  </div>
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
          {rewardsLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : !rewards || rewards.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No rewards configured</p>
              <p className="text-sm mt-1">Check back soon for earning opportunities!</p>
            </div>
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
