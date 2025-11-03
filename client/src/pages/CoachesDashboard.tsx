import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { Search, Users, TrendingUp, Activity, Calendar, Plus } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

interface Client {
  relationship: any;
  user: {
    id: string;
    username: string;
    email: string;
  };
  healthMetrics: any;
  clientProfile: any;
  currentWorkoutPlan: any;
  latestBodyMetrics: any;
}

export default function CoachesDashboard() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: coach } = useQuery({
    queryKey: ['/api/coaches/me'],
    enabled: !!user
  });

  const { data: clients = [], isLoading } = useQuery<Client[]>({
    queryKey: ['/api/coaches/clients'],
    enabled: !!coach
  });

  const { data: unreviewedLogs = [] } = useQuery({
    queryKey: ['/api/coaches/experience-logs/unreviewed'],
    enabled: !!coach
  });

  const filteredClients = clients.filter(client =>
    client.user?.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProgressColor = (weight?: number, goalWeight?: number) => {
    if (!weight || !goalWeight) return "default";
    const diff = Math.abs(weight - goalWeight);
    if (diff < 5) return "success";
    if (diff < 10) return "warning";
    return "default";
  };

  if (!coach) {
    return (
      <div className="container max-w-4xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Coach Profile Not Found</CardTitle>
            <CardDescription>
              You need to create a coach profile to access the coach dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button data-testid="button-create-coach">Create Coach Profile</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Coach Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your clients and track their progress
          </p>
        </div>
        <Button data-testid="button-add-client">
          <Plus className="h-4 w-4 mr-2" />
          Add Client
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-stat-total-clients">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
            <p className="text-xs text-muted-foreground">Active relationships</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-unreviewed-logs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreviewedLogs.length}</div>
            <p className="text-xs text-muted-foreground">Experience logs to review</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-active-plans">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clients.filter(c => c.currentWorkoutPlan).length}
            </div>
            <p className="text-xs text-muted-foreground">Clients with workout plans</p>
          </CardContent>
        </Card>

        <Card data-testid="card-stat-progress">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress Tracking</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clients.filter(c => c.latestBodyMetrics).length}
            </div>
            <p className="text-xs text-muted-foreground">With recent measurements</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Clients</CardTitle>
              <CardDescription>View and manage your client list</CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
                data-testid="input-search-clients"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No clients found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "Try adjusting your search" : "Add your first client to get started"}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredClients.map((client) => (
                <Link
                  key={client.user?.id}
                  href={`/coach/clients/${client.user?.id}`}
                  data-testid={`link-client-${client.user?.id}`}
                >
                  <Card className="cursor-pointer hover-elevate active-elevate-2 transition-all">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback>
                              {getInitials(client.user?.username || 'U')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-base" data-testid={`text-client-name-${client.user?.id}`}>
                              {client.user?.username}
                            </CardTitle>
                            <CardDescription className="text-sm">
                              {client.user?.email}
                            </CardDescription>
                          </div>
                        </div>
                        {client.clientProfile?.primaryGoal && (
                          <Badge variant="outline" data-testid={`badge-goal-${client.user?.id}`}>
                            {client.clientProfile.primaryGoal.replace('_', ' ')}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {client.latestBodyMetrics?.weight && (
                          <div>
                            <p className="text-muted-foreground">Current Weight</p>
                            <p className="font-medium" data-testid={`text-weight-${client.user?.id}`}>
                              {client.latestBodyMetrics.weight} lbs
                            </p>
                          </div>
                        )}
                        {client.healthMetrics?.goalWeight && (
                          <div>
                            <p className="text-muted-foreground">Goal Weight</p>
                            <p className="font-medium">
                              {client.healthMetrics.goalWeight} lbs
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {client.currentWorkoutPlan && (
                          <Badge variant="secondary" data-testid={`badge-has-plan-${client.user?.id}`}>
                            <Activity className="h-3 w-3 mr-1" />
                            Active Plan
                          </Badge>
                        )}
                        {client.clientProfile?.trainingExperience && (
                          <Badge variant="outline">
                            {client.clientProfile.trainingExperience}
                          </Badge>
                        )}
                        {client.latestBodyMetrics && (
                          <Badge
                            variant={getProgressColor(
                              client.latestBodyMetrics.weight,
                              client.healthMetrics?.goalWeight
                            ) as any}
                          >
                            <TrendingUp className="h-3 w-3 mr-1" />
                            Tracking
                          </Badge>
                        )}
                      </div>

                      {client.clientProfile?.currentInjuries?.length > 0 && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-destructive">
                            ⚠️ Current injuries: {client.clientProfile.currentInjuries.join(', ')}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
