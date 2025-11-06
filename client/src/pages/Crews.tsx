import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Users2, Plus, UserPlus, Trophy, Calendar, Target, Activity, MoreVertical, Ban } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { formatDistanceToNow } from "date-fns";

const getActivityMessage = (activity: any) => {
  switch (activity.activityType) {
    case 'member_joined':
      return `${activity.username} joined the crew`;
    case 'member_left':
      return `${activity.username} left the crew`;
    case 'challenge_created':
      return `${activity.username} created a challenge: ${activity.activityData?.challengeTitle}`;
    default:
      return `${activity.username} performed an action`;
  }
};

export default function Crews() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [createCrewOpen, setCreateCrewOpen] = useState(false);
  const [selectedCrew, setSelectedCrew] = useState<any>(null);
  const [crewDetailsOpen, setCrewDetailsOpen] = useState(false);
  const [createChallengeOpen, setCreateChallengeOpen] = useState(false);
  const [blockUserId, setBlockUserId] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState("");

  const crewForm = useForm({
    defaultValues: {
      name: '',
      description: '',
      isPrivate: false
    }
  });

  const challengeForm = useForm({
    defaultValues: {
      title: '',
      description: '',
      goal: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: ''
    }
  });

  const { data: allCrews = [], isLoading: crewsLoading } = useQuery<any[]>({
    queryKey: ['/api/crews'],
  });

  const { data: crewDetails } = useQuery<any>({
    queryKey: ['/api/crews', selectedCrew?.id],
    enabled: !!selectedCrew?.id && crewDetailsOpen,
  });

  const { data: crewMembers = [] } = useQuery<any[]>({
    queryKey: ['/api/crews', selectedCrew?.id, 'members'],
    enabled: !!selectedCrew?.id && crewDetailsOpen,
  });

  const { data: crewChallenges = [] } = useQuery<any[]>({
    queryKey: ['/api/crews', selectedCrew?.id, 'challenges'],
    enabled: !!selectedCrew?.id && crewDetailsOpen,
  });
  
  const { data: crewActivities = [] } = useQuery<any[]>({
    queryKey: ['/api/crews', selectedCrew?.id, 'activities'],
    enabled: !!selectedCrew?.id && crewDetailsOpen,
  });

  const createCrewMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest('POST', '/api/crews', { ...data, createdBy: user?.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crews'] });
      setCreateCrewOpen(false);
      crewForm.reset();
      toast({ title: "Crew created!", description: "Your crew has been created successfully." });
    },
  });

  const joinCrewMutation = useMutation({
    mutationFn: (crewId: string) =>
      apiRequest('POST', `/api/crews/${crewId}/join`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crews'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'members'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'activities'] });
      toast({ title: "Joined crew!", description: "You've successfully joined the crew." });
    },
  });

  const leaveCrewMutation = useMutation({
    mutationFn: (crewId: string) =>
      apiRequest('DELETE', `/api/crews/${crewId}/leave`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crews'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'members'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'activities'] });
      setCrewDetailsOpen(false);
      toast({ title: "Left crew", description: "You've left the crew." });
    },
  });

  const createChallengeMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest(`/api/crews/${selectedCrew?.id}/challenges`, 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'challenges'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'activities'] });
      setCreateChallengeOpen(false);
      challengeForm.reset();
      toast({ title: "Challenge created!", description: "Crew challenge has been created." });
    },
  });

  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason?: string }) => 
      apiRequest(`/api/users/${userId}/block`, 'POST', { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/crews', selectedCrew?.id, 'members'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crews'] });
      setBlockUserId(null);
      setBlockReason("");
      toast({ description: "User blocked successfully. You will no longer see them in crews." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to block user. Please try again."
      });
    }
  });

  const myCrews = allCrews?.filter((t: any) => 
    crewMembers?.some((m: any) => m.userId === user?.id)
  ) || [];

  const isCrewMember = crewMembers?.some((m: any) => m.userId === user?.id);
  const isCrewAdmin = crewMembers?.some((m: any) => m.userId === user?.id && m.role === 'admin');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
              <Users2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-serif">Crews</h1>
              <p className="text-muted-foreground">Collaborate and compete together</p>
            </div>
          </div>
          <Button onClick={() => setCreateCrewOpen(true)} data-testid="button-create-crew">
            <Plus className="h-4 w-4 mr-2" />
            Create Crew
          </Button>
        </div>
      </div>

      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="browse" data-testid="tab-browse-crews">Browse Crews</TabsTrigger>
          <TabsTrigger value="my-crews" data-testid="tab-my-crews">
            My Crews {myCrews.length > 0 && <Badge variant="secondary" className="ml-1">{myCrews.length}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Crews</CardTitle>
              <CardDescription>Browse and join public crews</CardDescription>
            </CardHeader>
            <CardContent>
              {crewsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : allCrews && allCrews.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {allCrews.map((crew: any) => (
                    <Card key={crew.id} className="hover-elevate cursor-pointer" onClick={() => {
                      setSelectedCrew(crew);
                      setCrewDetailsOpen(true);
                    }} data-testid={`crew-card-${crew.id}`}>
                      <CardHeader>
                        <CardTitle className="text-lg" data-testid={`crew-name-${crew.id}`}>{crew.name}</CardTitle>
                        <CardDescription className="line-clamp-2">{crew.description || 'No description'}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users2 className="h-4 w-4" />
                          <span data-testid={`crew-members-${crew.id}`}>{crew.memberCount} members</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No crews available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="my-crews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Crews</CardTitle>
              <CardDescription>Crews you're a member of</CardDescription>
            </CardHeader>
            <CardContent>
              {myCrews.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {myCrews.map((crew: any) => (
                    <Card key={crew.id} className="hover-elevate cursor-pointer" onClick={() => {
                      setSelectedCrew(crew);
                      setCrewDetailsOpen(true);
                    }} data-testid={`my-crew-${crew.id}`}>
                      <CardHeader>
                        <CardTitle className="text-lg">{crew.name}</CardTitle>
                        <CardDescription className="line-clamp-2">{crew.description || 'No description'}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users2 className="h-4 w-4" />
                          <span>{crew.memberCount} members</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>You haven't joined any crews yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={createCrewOpen} onOpenChange={setCreateCrewOpen}>
        <DialogContent data-testid="dialog-create-crew">
          <DialogHeader>
            <DialogTitle>Create New Crew</DialogTitle>
            <DialogDescription>Create a crew to collaborate with others</DialogDescription>
          </DialogHeader>
          <form onSubmit={crewForm.handleSubmit((data) => createCrewMutation.mutate(data))}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Crew Name</Label>
                <Input
                  id="name"
                  {...crewForm.register('name', { required: true })}
                  placeholder="Enter crew name"
                  data-testid="input-crew-name"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  {...crewForm.register('description')}
                  placeholder="What is this crew about?"
                  data-testid="input-crew-description"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isPrivate">Private Crew</Label>
                <Switch
                  id="isPrivate"
                  checked={crewForm.watch('isPrivate')}
                  onCheckedChange={(checked) => crewForm.setValue('isPrivate', checked)}
                  data-testid="switch-crew-private"
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setCreateCrewOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createCrewMutation.isPending} data-testid="button-submit-crew">
                Create Crew
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={crewDetailsOpen} onOpenChange={setCrewDetailsOpen}>
        <DialogContent className="max-w-2xl" data-testid="dialog-crew-details">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedCrew?.name}</DialogTitle>
            <DialogDescription>{selectedCrew?.description || 'No description'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users2 className="h-4 w-4" />
                Members ({crewMembers?.length || 0})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {crewMembers?.map((member: any) => (
                  <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg border" data-testid={`member-${member.userId}`}>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{member.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="flex-1">{member.username}</span>
                    {member.role === 'admin' && <Badge variant="secondary">Admin</Badge>}
                    {member.userId !== user?.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-member-menu-${member.userId}`}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => setBlockUserId(member.userId)}
                            data-testid={`button-block-member-${member.userId}`}
                          >
                            <Ban className="mr-2 h-4 w-4" />
                            Block User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Recent Activity
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {crewActivities && crewActivities.length > 0 ? (
                  crewActivities.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg border text-sm" data-testid={`activity-${activity.id}`}>
                      <Activity className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm">{getActivityMessage(activity)}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No activity yet</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Crew Challenges ({crewChallenges?.length || 0})
                </h3>
                {isCrewAdmin && (
                  <Button size="sm" variant="outline" onClick={() => setCreateChallengeOpen(true)} data-testid="button-create-challenge">
                    <Plus className="h-4 w-4 mr-1" />
                    Create
                  </Button>
                )}
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {crewChallenges && crewChallenges.length > 0 ? (
                  crewChallenges.map((challenge: any) => (
                    <Card key={challenge.id} data-testid={`challenge-${challenge.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-base">{challenge.title}</CardTitle>
                            <CardDescription className="text-sm">{challenge.description}</CardDescription>
                          </div>
                          <Badge variant={challenge.status === 'active' ? 'default' : 'secondary'}>
                            {challenge.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-3">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <span>{challenge.goal}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(challenge.startDate).toLocaleDateString()} - {new Date(challenge.endDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No challenges yet</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            {isCrewMember ? (
              <Button
                variant="outline"
                onClick={() => leaveCrewMutation.mutate(selectedCrew?.id)}
                disabled={leaveCrewMutation.isPending}
                data-testid="button-leave-crew"
              >
                Leave Crew
              </Button>
            ) : (
              <Button
                onClick={() => joinCrewMutation.mutate(selectedCrew?.id)}
                disabled={joinCrewMutation.isPending}
                data-testid="button-join-crew"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Join Crew
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createChallengeOpen} onOpenChange={setCreateChallengeOpen}>
        <DialogContent data-testid="dialog-create-challenge">
          <DialogHeader>
            <DialogTitle>Create Crew Challenge</DialogTitle>
            <DialogDescription>Set a goal for your crew to achieve together</DialogDescription>
          </DialogHeader>
          <form onSubmit={challengeForm.handleSubmit((data) => createChallengeMutation.mutate(data))}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Challenge Title</Label>
                <Input
                  id="title"
                  {...challengeForm.register('title', { required: true })}
                  placeholder="e.g., 100K Steps This Week"
                  data-testid="input-challenge-title"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  {...challengeForm.register('description', { required: true })}
                  placeholder="Describe the challenge"
                  data-testid="input-challenge-description"
                />
              </div>
              <div>
                <Label htmlFor="goal">Goal</Label>
                <Input
                  id="goal"
                  {...challengeForm.register('goal', { required: true })}
                  placeholder="e.g., Combined 100,000 steps"
                  data-testid="input-challenge-goal"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    {...challengeForm.register('startDate', { required: true })}
                    data-testid="input-challenge-start"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    {...challengeForm.register('endDate', { required: true })}
                    data-testid="input-challenge-end"
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setCreateChallengeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createChallengeMutation.isPending} data-testid="button-submit-challenge">
                Create Challenge
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!blockUserId} onOpenChange={(open) => !open && setBlockUserId(null)}>
        <DialogContent data-testid="dialog-block-user">
          <DialogHeader>
            <DialogTitle>Block User</DialogTitle>
            <DialogDescription>
              This user will no longer be able to see your content and you will not see them in crews.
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
