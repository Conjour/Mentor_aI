import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, Award, Clock, MapPin, Heart, Zap, RefreshCw, Link2, Unlink } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { PremiumFeatureGate } from "@/components/PremiumBadge";

const ACTIVITY_ICONS: Record<string, any> = {
  Run: Activity,
  Ride: Activity,
  Swim: Activity,
  Hike: MapPin,
  Walk: Activity,
  Workout: Zap,
  WeightTraining: Zap,
  default: Activity,
};

export default function Strava() {
  return (
    <PremiumFeatureGate>
      <StravaContent />
    </PremiumFeatureGate>
  );
}

function StravaContent() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: statusData } = useQuery({
    queryKey: ["/api/users", user?.id, "strava/status"],
    enabled: !!user,
  });

  const { data: activities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "strava/activities"],
    enabled: !!user && statusData?.connected,
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/strava/auth-url");
      const data = await response.json();
      window.location.href = data.url;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/users/${user?.id}/strava/sync`, {});
    },
    onSuccess: (data) => {
      toast({
        title: "Activities synced",
        description: `${data.count} activities synced from Strava`,
      });
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/users" && query.queryKey[2] === "strava/activities"
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/users/${user?.id}/strava/disconnect`, {});
    },
    onSuccess: () => {
      toast({
        title: "Disconnected",
        description: "Your Strava account has been disconnected",
      });
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/users" && query.queryKey[2] === "strava/status"
      });
    },
  });

  const formatDistance = (meters: number) => {
    const km = meters / 1000;
    return `${km.toFixed(2)} km`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const formatPace = (metersPerSecond: number) => {
    if (!metersPerSecond) return "N/A";
    const kmh = metersPerSecond * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Strava Integration</h1>
          <p className="text-muted-foreground mt-1">
            Connect your Strava account to automatically track your activities
          </p>
        </div>
      </div>

      {!statusData?.connected ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Connect Strava
            </CardTitle>
            <CardDescription>
              Link your Strava account to import your runs, rides, and other activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => connectMutation.mutate()} 
              disabled={connectMutation.isPending}
              className="w-full sm:w-auto"
              data-testid="button-connect-strava"
            >
              <Link2 className="mr-2 h-4 w-4" />
              Connect with Strava
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Connected Account
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {statusData.athlete?.firstname} {statusData.athlete?.lastname}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => syncMutation.mutate()}
                    disabled={syncMutation.isPending}
                    data-testid="button-sync-activities"
                  >
                    <RefreshCw className={`mr-2 h-4 w-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
                    Sync
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => disconnectMutation.mutate()}
                    disabled={disconnectMutation.isPending}
                    data-testid="button-disconnect-strava"
                  >
                    <Unlink className="mr-2 h-4 w-4" />
                    Disconnect
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div>
            <h2 className="text-2xl font-semibold mb-4">Recent Activities</h2>
            {activitiesLoading ? (
              <div className="grid gap-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-muted rounded w-1/3"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : activities.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  No activities found. Click Sync to import your recent activities.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {activities.map((activity: any) => {
                  const IconComponent = ACTIVITY_ICONS[activity.type] || ACTIVITY_ICONS.default;
                  
                  return (
                    <Card key={activity.id} className="hover-elevate" data-testid={`card-activity-${activity.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <IconComponent className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-lg mb-1" data-testid={`text-activity-name-${activity.id}`}>
                                {activity.name}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                                <Clock className="h-3 w-3" />
                                <span>{format(new Date(activity.startDate), "MMM d, yyyy 'at' h:mm a")}</span>
                              </div>
                              
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {activity.distance && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Distance</p>
                                    <p className="font-semibold">{formatDistance(activity.distance)}</p>
                                  </div>
                                )}
                                {activity.movingTime && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Duration</p>
                                    <p className="font-semibold">{formatDuration(activity.movingTime)}</p>
                                  </div>
                                )}
                                {activity.averageSpeed && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Avg Speed</p>
                                    <p className="font-semibold">{formatPace(activity.averageSpeed)}</p>
                                  </div>
                                )}
                                {activity.totalElevationGain && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Elevation</p>
                                    <p className="font-semibold">{Math.round(activity.totalElevationGain)}m</p>
                                  </div>
                                )}
                              </div>

                              {(activity.averageHeartrate || activity.calories) && (
                                <div className="flex gap-4 mt-3">
                                  {activity.averageHeartrate && (
                                    <div className="flex items-center gap-1 text-sm">
                                      <Heart className="h-3 w-3 text-red-500" />
                                      <span>{Math.round(activity.averageHeartrate)} bpm</span>
                                    </div>
                                  )}
                                  {activity.calories && (
                                    <div className="flex items-center gap-1 text-sm">
                                      <Zap className="h-3 w-3 text-orange-500" />
                                      <span>{Math.round(activity.calories)} cal</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {activity.kudosCount > 0 && (
                              <Badge variant="secondary" className="gap-1">
                                <Award className="h-3 w-3" />
                                {activity.kudosCount}
                              </Badge>
                            )}
                            <Badge>{activity.type}</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
