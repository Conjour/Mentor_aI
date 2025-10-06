import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, TrendingDown, Bell, BellOff, Star, ExternalLink, Newspaper, DollarSign } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PriceAlert, FavoriteAsset } from "@shared/schema";

type MessariAsset = {
  id: string;
  symbol: string;
  name: string;
  metrics?: {
    market_data: {
      price_usd: number;
      percent_change_usd_last_24_hours: number;
      volume_last_24_hours: number;
      market_cap: number;
    };
  };
};

type MessariNewsItem = {
  id: string;
  title: string;
  content: string;
  url: string;
  published_at: string;
  references?: Array<{ name: string; symbol: string }>;
};

export default function Markets() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<MessariAsset | null>(null);
  const [alertPrice, setAlertPrice] = useState("");
  const [alertCondition, setAlertCondition] = useState<"above" | "below">("above");

  const { data: assetsData, isLoading: assetsLoading } = useQuery<{ data: MessariAsset[] }>({
    queryKey: ["/api/markets/assets"],
    refetchInterval: 60000,
  });

  const { data: newsData, isLoading: newsLoading } = useQuery<{ data: MessariNewsItem[] }>({
    queryKey: ["/api/markets/news"],
    refetchInterval: 300000,
  });

  const { data: alerts = [] } = useQuery<PriceAlert[]>({
    queryKey: ["/api/users", user?.id, "price-alerts"],
    enabled: !!user,
  });

  const { data: favorites = [] } = useQuery<FavoriteAsset[]>({
    queryKey: ["/api/users", user?.id, "favorite-assets"],
    enabled: !!user,
  });

  const createAlertMutation = useMutation({
    mutationFn: async (data: { assetId: string; assetSymbol: string; assetName: string; targetPrice: number; condition: string; isActive: boolean }) =>
      apiRequest(`/api/users/${user?.id}/price-alerts`, "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "price-alerts"] });
      toast({ title: "Price alert created successfully" });
      setSelectedAsset(null);
      setAlertPrice("");
    },
  });

  const deleteAlertMutation = useMutation({
    mutationFn: async (id: string) => apiRequest(`/api/users/${user?.id}/price-alerts/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "price-alerts"] });
      toast({ title: "Alert deleted" });
    },
  });

  const toggleAlertMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest(`/api/users/${user?.id}/price-alerts/${id}`, "PATCH", { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "price-alerts"] });
    },
  });

  const addFavoriteMutation = useMutation({
    mutationFn: async (data: { assetId: string; assetSymbol: string; assetName: string }) =>
      apiRequest(`/api/users/${user?.id}/favorite-assets`, "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "favorite-assets"] });
      toast({ title: "Added to favorites" });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest(`/api/users/${user?.id}/favorite-assets/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "favorite-assets"] });
      toast({ title: "Removed from favorites" });
    },
  });

  const assets = assetsData?.data?.slice(0, 100) || [];
  const news = newsData?.data?.slice(0, 20) || [];

  const favoriteAssets = assets.filter(asset =>
    favorites.some(fav => fav.assetId === asset.id)
  );

  const filteredAssets = assets.filter(asset =>
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: price < 1 ? 6 : 2,
    }).format(price);
  };

  const formatMarketCap = (cap: number) => {
    if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
    if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`;
    if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`;
    return `$${cap.toFixed(0)}`;
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`;
    if (vol >= 1e6) return `$${(vol / 1e6).toFixed(2)}M`;
    if (vol >= 1e3) return `$${(vol / 1e3).toFixed(2)}K`;
    return `$${vol.toFixed(0)}`;
  };

  const isFavorite = (assetId: string) => favorites.some(fav => fav.assetId === assetId);

  const handleToggleFavorite = (asset: MessariAsset) => {
    const existing = favorites.find(fav => fav.assetId === asset.id);
    if (existing) {
      removeFavoriteMutation.mutate(existing.id);
    } else {
      addFavoriteMutation.mutate({
        assetId: asset.id,
        assetSymbol: asset.symbol,
        assetName: asset.name,
      });
    }
  };

  const handleCreateAlert = () => {
    if (!selectedAsset || !alertPrice) return;

    createAlertMutation.mutate({
      assetId: selectedAsset.id,
      assetSymbol: selectedAsset.symbol,
      assetName: selectedAsset.name,
      targetPrice: parseFloat(alertPrice),
      condition: alertCondition,
      isActive: true,
    });
  };

  return (
    <div className="h-full overflow-hidden flex flex-col">
      <div className="flex-none p-6 pb-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold" data-testid="heading-markets">Crypto Markets</h1>
            <p className="text-muted-foreground">Track prices and set alerts</p>
          </div>
          <Badge variant="secondary" className="gap-2" data-testid="badge-live-prices">
            <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            Live Prices
          </Badge>
        </div>

        <Input
          placeholder="Search assets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
          data-testid="input-search-assets"
        />
      </div>

      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="markets" className="h-full flex flex-col">
          <TabsList className="flex-none mx-6 mt-4" data-testid="tabs-markets">
            <TabsTrigger value="markets" data-testid="tab-markets">Markets</TabsTrigger>
            <TabsTrigger value="favorites" data-testid="tab-favorites">Favorites ({favorites.length})</TabsTrigger>
            <TabsTrigger value="alerts" data-testid="tab-alerts">Alerts ({alerts.length})</TabsTrigger>
            <TabsTrigger value="news" data-testid="tab-news">News</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="markets" className="h-full m-0 p-6 pt-4 data-[state=inactive]:hidden">
              {assetsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-muted-foreground" data-testid="text-loading-markets">Loading markets...</div>
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="grid gap-3">
                    {filteredAssets.map((asset) => {
                      const price = asset.metrics?.market_data?.price_usd ?? 0;
                      const change = asset.metrics?.market_data?.percent_change_usd_last_24_hours ?? 0;
                      const volume = asset.metrics?.market_data?.volume_last_24_hours ?? 0;
                      const marketCap = asset.metrics?.market_data?.market_cap ?? 0;
                      const isPositive = change >= 0;

                      return (
                        <Card key={asset.id} className="hover-elevate" data-testid={`card-asset-${asset.symbol}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleToggleFavorite(asset)}
                                  className="flex-none"
                                  data-testid={`button-favorite-${asset.symbol}`}
                                >
                                  <Star className={`h-4 w-4 ${isFavorite(asset.id) ? "fill-amber-500 text-amber-500" : ""}`} />
                                </Button>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-lg" data-testid={`text-asset-name-${asset.symbol}`}>{asset.name}</h3>
                                    <Badge variant="outline" data-testid={`badge-symbol-${asset.symbol}`}>{asset.symbol}</Badge>
                                  </div>

                                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                    <div className="text-muted-foreground">Market Cap</div>
                                    <div data-testid={`text-marketcap-${asset.symbol}`}>{formatMarketCap(marketCap)}</div>
                                    <div className="text-muted-foreground">Volume 24h</div>
                                    <div data-testid={`text-volume-${asset.symbol}`}>{formatVolume(volume)}</div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-2 flex-none">
                                <div className="text-right">
                                  <div className="text-2xl font-bold" data-testid={`text-price-${asset.symbol}`}>{formatPrice(price)}</div>
                                  <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? "text-teal-500" : "text-red-500"}`} data-testid={`text-change-${asset.symbol}`}>
                                    {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                    {isPositive ? "+" : ""}{change.toFixed(2)}%
                                  </div>
                                </div>

                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setSelectedAsset(asset)}
                                      data-testid={`button-alert-${asset.symbol}`}
                                    >
                                      <Bell className="h-3 w-3 mr-1" />
                                      Alert
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent data-testid="dialog-create-alert">
                                    <DialogHeader>
                                      <DialogTitle>Create Price Alert</DialogTitle>
                                      <DialogDescription>
                                        Set a target price for {selectedAsset?.name}
                                      </DialogDescription>
                                    </DialogHeader>

                                    <div className="space-y-4 pt-4">
                                      <div>
                                        <Label>Current Price</Label>
                                        <div className="text-2xl font-bold mt-1" data-testid="text-current-price-dialog">
                                          {selectedAsset && formatPrice(selectedAsset.metrics?.market_data?.price_usd ?? 0)}
                                        </div>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="condition">Alert Condition</Label>
                                        <Select value={alertCondition} onValueChange={(v) => setAlertCondition(v as "above" | "below")}>
                                          <SelectTrigger id="condition" data-testid="select-alert-condition">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="above" data-testid="option-above">Price goes above</SelectItem>
                                            <SelectItem value="below" data-testid="option-below">Price goes below</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="target-price">Target Price (USD)</Label>
                                        <Input
                                          id="target-price"
                                          type="number"
                                          placeholder="0.00"
                                          value={alertPrice}
                                          onChange={(e) => setAlertPrice(e.target.value)}
                                          data-testid="input-target-price"
                                        />
                                      </div>

                                      <Button
                                        className="w-full"
                                        onClick={handleCreateAlert}
                                        disabled={!alertPrice || createAlertMutation.isPending}
                                        data-testid="button-create-alert"
                                      >
                                        {createAlertMutation.isPending ? "Creating..." : "Create Alert"}
                                      </Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="favorites" className="h-full m-0 p-6 pt-4 data-[state=inactive]:hidden">
              {favoriteAssets.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <Star className="h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground" data-testid="text-no-favorites">No favorite assets yet</p>
                  <p className="text-sm text-muted-foreground">Star assets to add them here</p>
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="grid gap-3">
                    {favoriteAssets.map((asset) => {
                      const price = asset.metrics?.market_data?.price_usd ?? 0;
                      const change = asset.metrics?.market_data?.percent_change_usd_last_24_hours ?? 0;
                      const isPositive = change >= 0;

                      return (
                        <Card key={asset.id} className="hover-elevate" data-testid={`card-favorite-${asset.symbol}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleToggleFavorite(asset)}
                                  data-testid={`button-unfavorite-${asset.symbol}`}
                                >
                                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                                </Button>

                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold" data-testid={`text-favorite-name-${asset.symbol}`}>{asset.name}</h3>
                                    <Badge variant="outline" data-testid={`badge-favorite-symbol-${asset.symbol}`}>{asset.symbol}</Badge>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right">
                                <div className="text-xl font-bold" data-testid={`text-favorite-price-${asset.symbol}`}>{formatPrice(price)}</div>
                                <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? "text-teal-500" : "text-red-500"}`} data-testid={`text-favorite-change-${asset.symbol}`}>
                                  {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                  {isPositive ? "+" : ""}{change.toFixed(2)}%
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="alerts" className="h-full m-0 p-6 pt-4 data-[state=inactive]:hidden">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <Bell className="h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground" data-testid="text-no-alerts">No price alerts set</p>
                  <p className="text-sm text-muted-foreground">Create alerts from the Markets tab</p>
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="grid gap-3">
                    {alerts.map((alert) => (
                      <Card key={alert.id} className="hover-elevate" data-testid={`card-alert-${alert.assetSymbol}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => toggleAlertMutation.mutate({ id: alert.id, isActive: !alert.isActive })}
                                data-testid={`button-toggle-alert-${alert.assetSymbol}`}
                              >
                                {alert.isActive ? (
                                  <Bell className="h-4 w-4 text-teal-500" />
                                ) : (
                                  <BellOff className="h-4 w-4 text-muted-foreground" />
                                )}
                              </Button>

                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold" data-testid={`text-alert-name-${alert.assetSymbol}`}>{alert.assetName}</h3>
                                  <Badge variant="outline" data-testid={`badge-alert-symbol-${alert.assetSymbol}`}>{alert.assetSymbol}</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground" data-testid={`text-alert-condition-${alert.assetSymbol}`}>
                                  Alert when price goes {alert.condition} {formatPrice(alert.targetPrice)}
                                </p>
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteAlertMutation.mutate(alert.id)}
                              disabled={deleteAlertMutation.isPending}
                              data-testid={`button-delete-alert-${alert.assetSymbol}`}
                            >
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="news" className="h-full m-0 p-6 pt-4 data-[state=inactive]:hidden">
              {newsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-muted-foreground" data-testid="text-loading-news">Loading news...</div>
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="grid gap-4">
                    {news.map((item) => (
                      <Card key={item.id} className="hover-elevate" data-testid={`card-news-${item.id}`}>
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <CardTitle className="text-lg mb-2" data-testid={`text-news-title-${item.id}`}>{item.title}</CardTitle>
                              {item.references && item.references.length > 0 && (
                                <div className="flex gap-2 flex-wrap mb-2">
                                  {item.references.slice(0, 3).map((ref, i) => (
                                    <Badge key={i} variant="secondary" data-testid={`badge-news-ref-${item.id}-${i}`}>
                                      {ref.symbol}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              <CardDescription className="text-xs" data-testid={`text-news-date-${item.id}`}>
                                {new Date(item.published_at).toLocaleString()}
                              </CardDescription>
                            </div>

                            <Button
                              size="icon"
                              variant="ghost"
                              asChild
                              data-testid={`button-news-link-${item.id}`}
                            >
                              <a href={item.url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          </div>
                        </CardHeader>
                        {item.content && (
                          <>
                            <Separator />
                            <CardContent className="pt-4">
                              <p className="text-sm text-muted-foreground line-clamp-3" data-testid={`text-news-content-${item.id}`}>
                                {item.content}
                              </p>
                            </CardContent>
                          </>
                        )}
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
