import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Coins, 
  Sparkles, 
  GraduationCap, 
  Users, 
  Lock, 
  Gift, 
  Check, 
  Clock, 
  X,
  ShoppingCart,
  AlertCircle
} from "lucide-react";

interface RewardItem {
  id: string;
  name: string;
  description: string;
  category: string;
  tokenCost: number;
  imageUrl: string | null;
  stock: number | null;
  isActive: boolean;
  featured: boolean;
  metadata: any;
  inStock: boolean;
}

interface Redemption {
  id: string;
  userId: string;
  rewardItemId: string;
  tokenAmount: number;
  status: string;
  fulfillmentDate: Date | null;
  expiryDate: Date | null;
  metadata: any;
  createdAt: Date;
  rewardItem: {
    name: string;
    description: string;
    category: string;
    imageUrl: string | null;
  };
}

interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

const CATEGORY_ICONS = {
  'Sparkles': Sparkles,
  'GraduationCap': GraduationCap,
  'Users': Users,
  'Lock': Lock,
  'Gift': Gift,
};

export default function Marketplace() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<RewardItem | null>(null);
  const [isRedeemDialogOpen, setIsRedeemDialogOpen] = useState(false);

  const { data: balance, isLoading: balanceLoading } = useQuery<{ balance: number }>({
    queryKey: ['/api/crypto/balance', user?.id],
    enabled: !!user,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/marketplace/categories'],
    enabled: !!user,
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery<RewardItem[]>({
    queryKey: ['/api/marketplace/items', selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      const response = await fetch(`/api/marketplace/items?${params}`);
      if (!response.ok) throw new Error('Failed to fetch items');
      return response.json();
    },
    enabled: !!user,
  });

  const { data: redemptions = [], isLoading: redemptionsLoading } = useQuery<Redemption[]>({
    queryKey: ['/api/marketplace/redemptions'],
    enabled: !!user,
  });

  const redeemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const response = await fetch('/api/marketplace/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to redeem');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crypto/transactions'] });
      
      toast({
        title: "Success!",
        description: "Reward redeemed successfully. Check your redemptions tab for details.",
      });
      
      setIsRedeemDialogOpen(false);
      setSelectedItem(null);
    },
    onError: (error: any) => {
      toast({
        title: "Redemption Failed",
        description: error.message || "Failed to redeem reward. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRedeemClick = (item: RewardItem) => {
    setSelectedItem(item);
    setIsRedeemDialogOpen(true);
  };

  const handleConfirmRedeem = () => {
    if (selectedItem) {
      redeemMutation.mutate(selectedItem.id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" data-testid={`badge-status-pending`}><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      case 'fulfilled':
        return <Badge variant="default" data-testid={`badge-status-fulfilled`}><Check className="w-3 h-3 mr-1" /> Fulfilled</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" data-testid={`badge-status-cancelled`}><X className="w-3 h-3 mr-1" /> Cancelled</Badge>;
      default:
        return <Badge variant="outline" data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  const filteredItems = selectedCategory === 'all' 
    ? items 
    : items.filter(item => item.category === selectedCategory);

  const featuredItems = items.filter(item => item.featured);

  return (
    <TooltipProvider>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="heading-marketplace">Token Marketplace</h1>
            <p className="text-muted-foreground">Redeem your N+ICE tokens for exclusive rewards</p>
          </div>
        <Card className="w-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Your Balance</CardTitle>
          </CardHeader>
          <CardContent>
            {balanceLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                <span className="text-2xl font-bold" data-testid="text-balance">
                  {balance?.balance?.toFixed(2) || '0.00'}
                </span>
                <span className="text-sm text-muted-foreground">NICE</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="browse" data-testid="tab-browse">Browse Rewards</TabsTrigger>
          <TabsTrigger value="redemptions" data-testid="tab-redemptions">My Redemptions</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {featuredItems.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Featured Rewards</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredItems.map((item) => (
                  <Card key={item.id} className="flex flex-col" data-testid={`card-featured-${item.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg line-clamp-2">{item.name}</CardTitle>
                        {item.featured && <Badge variant="default" className="shrink-0">Featured</Badge>}
                      </div>
                      <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Coins className="w-4 h-4 text-primary" />
                        <span className="text-xl font-bold">{item.tokenCost}</span>
                        <span className="text-sm text-muted-foreground">NICE</span>
                      </div>
                      {!item.inStock && (
                        <Badge variant="destructive">Out of Stock</Badge>
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => handleRedeemClick(item)}
                        disabled={!item.inStock || (balance?.balance || 0) < item.tokenCost}
                        data-testid={`button-redeem-${item.id}`}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Redeem Now
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('all')}
                data-testid="button-category-all"
              >
                All Rewards
              </Button>
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.icon as keyof typeof CATEGORY_ICONS] || Sparkles;
                return (
                  <Tooltip key={category.id}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={selectedCategory === category.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedCategory(category.id)}
                        data-testid={`button-category-${category.id}`}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {category.name}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{category.description}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>

            {itemsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-8 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">No rewards available</p>
                  <p className="text-sm text-muted-foreground">Check back later for new rewards!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                  <Card key={item.id} className="flex flex-col" data-testid={`card-item-${item.id}`}>
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-2">{item.name}</CardTitle>
                      <CardDescription className="line-clamp-2">{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Coins className="w-4 h-4 text-primary" />
                        <span className="text-xl font-bold">{item.tokenCost}</span>
                        <span className="text-sm text-muted-foreground">NICE</span>
                      </div>
                      {!item.inStock && (
                        <Badge variant="destructive">Out of Stock</Badge>
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => handleRedeemClick(item)}
                        disabled={!item.inStock || (balance?.balance || 0) < item.tokenCost}
                        data-testid={`button-redeem-${item.id}`}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Redeem
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="redemptions" className="space-y-4">
          {redemptionsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : redemptions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Gift className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No redemptions yet</p>
                <p className="text-sm text-muted-foreground">Browse rewards and start redeeming!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {redemptions.map((redemption) => (
                <Card key={redemption.id} data-testid={`card-redemption-${redemption.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle>{redemption.rewardItem.name}</CardTitle>
                        <CardDescription>{redemption.rewardItem.description}</CardDescription>
                      </div>
                      {getStatusBadge(redemption.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{redemption.tokenAmount} NICE</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span>{new Date(redemption.createdAt).toLocaleDateString()}</span>
                      </div>
                      {redemption.expiryDate && (
                        <div className="flex items-center gap-1">
                          <AlertCircle className="w-4 h-4 text-muted-foreground" />
                          <span>Expires: {new Date(redemption.expiryDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isRedeemDialogOpen} onOpenChange={setIsRedeemDialogOpen}>
        <DialogContent data-testid="dialog-redeem">
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
            <DialogDescription>
              Are you sure you want to redeem this reward?
            </DialogDescription>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{selectedItem.name}</CardTitle>
                  <CardDescription>{selectedItem.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-primary" />
                    <span className="text-xl font-bold">{selectedItem.tokenCost}</span>
                    <span className="text-sm text-muted-foreground">NICE tokens</span>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-muted p-4 rounded-md space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current Balance:</span>
                  <span className="font-medium">{balance?.balance?.toFixed(2)} NICE</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Cost:</span>
                  <span className="font-medium">-{selectedItem.tokenCost} NICE</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex justify-between text-sm font-bold">
                  <span>New Balance:</span>
                  <span>{((balance?.balance || 0) - selectedItem.tokenCost).toFixed(2)} NICE</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsRedeemDialogOpen(false)}
              data-testid="button-cancel-redeem"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmRedeem}
              disabled={redeemMutation.isPending}
              data-testid="button-confirm-redeem"
            >
              {redeemMutation.isPending ? "Redeeming..." : "Confirm Redemption"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </TooltipProvider>
  );
}
