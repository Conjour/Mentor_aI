import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Users, UserPlus, TrendingUp, Footprints, CheckCircle, Activity, MoreVertical, Ban } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function AccountabilityPartners() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPartner, setSelectedPartner] = useState<any>(null);
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);
  const [blockUserId, setBlockUserId] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState("");

  const { data: pairs = [], isLoading: pairsLoading } = useQuery<any[]>({
    queryKey: ['/api/users', user?.id, 'accountability-pairs'],
    enabled: !!user?.id,
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ['/api/browse-users'],
  });

  const { data: partnerProgress } = useQuery<any>({
    queryKey: ['/api/users', user?.id, 'accountability-pairs', selectedPartner?.partner?.id, 'progress'],
    enabled: !!selectedPartner?.partner?.id && progressDialogOpen,
  });

  const createPairMutation = useMutation({
    mutationFn: (partnerId: string) =>
      apiRequest('POST', `/api/users/${user?.id}/accountability-pairs`, { partnerId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'accountability-pairs'] });
      toast({ title: "Partner request sent!", description: "Your request has been sent successfully." });
    },
  });

  const acceptPairMutation = useMutation({
    mutationFn: (pairId: string) =>
      apiRequest('PATCH', `/api/users/${user?.id}/accountability-pairs/${pairId}/accept`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'accountability-pairs'] });
      toast({ title: "Partner accepted!", description: "You're now accountability partners." });
    },
  });

  const removePairMutation = useMutation({
    mutationFn: (pairId: string) =>
      apiRequest(`/api/users/${user?.id}/accountability-pairs/${pairId}`, 'DELETE', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'accountability-pairs'] });
      toast({ title: "Partner removed", description: "Partnership has been ended." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to remove partner. Please try again."
      });
    }
  });

  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason?: string }) => 
      apiRequest(`/api/users/${userId}/block`, 'POST', { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'accountability-pairs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/browse-users'] });
      setBlockUserId(null);
      setBlockReason("");
      toast({ description: "User blocked successfully. You will no longer see them as a potential partner." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to block user. Please try again."
      });
    }
  });

  const activePairs = pairs?.filter((p: any) => p.status === 'active') || [];
  const pendingPairs = pairs?.filter((p: any) => p.status === 'pending' && p.user2Id === user?.id) || [];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-serif">Accountability Partners</h1>
            <p className="text-muted-foreground">Stay motivated together</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="partners" className="space-y-6">
        <TabsList className="grid w-full max-w-lg grid-cols-3">
          <TabsTrigger value="partners" data-testid="tab-my-partners">My Partners</TabsTrigger>
          <TabsTrigger value="find" data-testid="tab-find-partners">Find Partners</TabsTrigger>
          <TabsTrigger value="requests" data-testid="tab-requests">
            Requests {pendingPairs.length > 0 && <Badge variant="secondary" className="ml-1">{pendingPairs.length}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="partners" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Partners</CardTitle>
              <CardDescription>Your accountability partners</CardDescription>
            </CardHeader>
            <CardContent>
              {pairsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : activePairs.length > 0 ? (
                <div className="space-y-3">
                  {activePairs.map((pair: any) => (
                    <div key={pair.id} className="flex items-center gap-4 p-4 rounded-lg border hover-elevate" data-testid={`partner-${pair.partner.id}`}>
                      <Avatar>
                        <AvatarFallback>{(pair.partner.username || pair.partner.email || 'User').slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`partner-name-${pair.partner.id}`}>{pair.partner.username || pair.partner.email || 'User'}</p>
                        <p className="text-sm text-muted-foreground">Accountability partner</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedPartner(pair);
                          setProgressDialogOpen(true);
                        }}
                        data-testid={`button-view-progress-${pair.partner.id}`}
                      >
                        <Activity className="h-4 w-4 mr-2" />
                        View Progress
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePairMutation.mutate(pair.id)}
                        data-testid={`button-remove-${pair.partner.id}`}
                      >
                        Remove
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-partner-menu-${pair.partner.id}`}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => setBlockUserId(pair.partner.id)}
                            data-testid={`button-block-partner-${pair.partner.id}`}
                          >
                            <Ban className="mr-2 h-4 w-4" />
                            Block User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No active partners yet</p>
                  <p className="text-sm">Find partners to stay accountable!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="find" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Browse Users</CardTitle>
              <CardDescription>Find accountability partners</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : allUsers && allUsers.length > 0 ? (
                <div className="space-y-2">
                  {allUsers.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-4 p-4 rounded-lg border hover-elevate" data-testid={`user-${u.id}`}>
                      <Avatar>
                        <AvatarFallback>{(u.username || u.email || 'User').slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`user-name-${u.id}`}>{u.username || u.email || 'User'}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => createPairMutation.mutate(u.id)}
                        disabled={createPairMutation.isPending}
                        data-testid={`button-add-partner-${u.id}`}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add Partner
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No users available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Requests</CardTitle>
              <CardDescription>Partnership requests awaiting your response</CardDescription>
            </CardHeader>
            <CardContent>
              {pairsLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : pendingPairs.length > 0 ? (
                <div className="space-y-3">
                  {pendingPairs.map((pair: any) => (
                    <div key={pair.id} className="flex items-center gap-4 p-4 rounded-lg border hover-elevate" data-testid={`request-${pair.id}`}>
                      <Avatar>
                        <AvatarFallback>{(pair.partner.username || pair.partner.email || 'User').slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold">{pair.partner.username || pair.partner.email || 'User'}</p>
                        <p className="text-sm text-muted-foreground">Wants to be your accountability partner</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => acceptPairMutation.mutate(pair.id)}
                        disabled={acceptPairMutation.isPending}
                        data-testid={`button-accept-${pair.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePairMutation.mutate(pair.id)}
                        data-testid={`button-decline-${pair.id}`}
                      >
                        Decline
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending requests</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={progressDialogOpen} onOpenChange={setProgressDialogOpen}>
        <DialogContent data-testid="dialog-partner-progress">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{(selectedPartner?.partner?.username || selectedPartner?.partner?.email || 'User').slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              {selectedPartner?.partner?.username || selectedPartner?.partner?.email || 'User'}'s Progress
            </DialogTitle>
            <DialogDescription>Recent activity (last 7 days)</DialogDescription>
          </DialogHeader>
          {partnerProgress && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Footprints className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium">Steps</p>
                    </div>
                    <p className="text-2xl font-bold" data-testid="partner-steps">{partnerProgress.recentSteps.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium">Habits</p>
                    </div>
                    <p className="text-2xl font-bold" data-testid="partner-habits">{partnerProgress.recentHabits}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium">Challenges</p>
                    </div>
                    <p className="text-2xl font-bold" data-testid="partner-challenges">{partnerProgress.recentChallenges}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium">Streak</p>
                    </div>
                    <p className="text-2xl font-bold" data-testid="partner-streak">{partnerProgress.stats?.currentStreak || 0} days</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!blockUserId} onOpenChange={(open) => !open && setBlockUserId(null)}>
        <DialogContent data-testid="dialog-block-user">
          <DialogHeader>
            <DialogTitle>Block User</DialogTitle>
            <DialogDescription>
              This user will no longer be able to see your content and you will not see them as a potential accountability partner.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="block-reason">Reason (Optional)</Label>
              <Textarea
                id="block-reason"
                placeholder="Why are you blocking this user?"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                rows={3}
                data-testid="input-block-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setBlockUserId(null)}
              data-testid="button-cancel-block"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => blockUserId && blockUserMutation.mutate({ userId: blockUserId, reason: blockReason })}
              disabled={blockUserMutation.isPending}
              data-testid="button-confirm-block"
            >
              {blockUserMutation.isPending ? "Blocking..." : "Block User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
