import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Smile, Battery, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { format } from "date-fns";
import type { MoodEnergyLog } from "@shared/schema";

interface MoodEnergyInsights {
  averageMood: number;
  averageEnergy: number;
  moodTrend: 'up' | 'down' | 'stable';
  energyTrend: 'up' | 'down' | 'stable';
  totalLogs: number;
  recentLogs: MoodEnergyLog[];
}

export default function MoodInsights() {
  const { user } = useAuth();

  const { data: insights, isLoading } = useQuery<MoodEnergyInsights>({
    queryKey: [`/api/users/${user?.id}/mood-energy-insights`],
    enabled: !!user?.id,
  });

  const { data: logs = [] } = useQuery<MoodEnergyLog[]>({
    queryKey: [`/api/users/${user?.id}/mood-energy-logs`],
    enabled: !!user?.id,
  });

  const getMoodLabel = (value: number) => {
    if (value >= 4) return { label: "Great", color: "bg-green-500" };
    if (value >= 3) return { label: "Good", color: "bg-blue-500" };
    if (value >= 2) return { label: "Okay", color: "bg-yellow-500" };
    return { label: "Low", color: "bg-red-500" };
  };

  const getEnergyLabel = (value: number) => {
    if (value >= 4) return { label: "High", color: "bg-green-500" };
    if (value >= 3) return { label: "Moderate", color: "bg-blue-500" };
    if (value >= 2) return { label: "Low", color: "bg-yellow-500" };
    return { label: "Very Low", color: "bg-red-500" };
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Activity className="w-4 h-4 text-muted-foreground" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading insights...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mood & Energy Insights</h1>
        <p className="text-muted-foreground">Track your emotional and physical wellbeing patterns</p>
      </div>

      {!insights || insights.totalLogs === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No mood/energy data yet. Start logging your mood and energy from the Dashboard!
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-avg-mood">
              <CardHeader className="pb-3">
                <CardDescription>Average Mood</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <Smile className="w-6 h-6" />
                  {insights.averageMood?.toFixed(1) || '0.0'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  {getTrendIcon(insights.moodTrend)}
                  <span className="text-sm text-muted-foreground capitalize">{insights.moodTrend}</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-avg-energy">
              <CardHeader className="pb-3">
                <CardDescription>Average Energy</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <Battery className="w-6 h-6" />
                  {insights.averageEnergy?.toFixed(1) || '0.0'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  {getTrendIcon(insights.energyTrend)}
                  <span className="text-sm text-muted-foreground capitalize">{insights.energyTrend}</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-total-logs">
              <CardHeader className="pb-3">
                <CardDescription>Total Check-ins</CardDescription>
                <CardTitle className="text-3xl">{insights.totalLogs || 0}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Logged entries</p>
              </CardContent>
            </Card>

            <Card data-testid="card-wellbeing-score">
              <CardHeader className="pb-3">
                <CardDescription>Wellbeing Score</CardDescription>
                <CardTitle className="text-3xl">
                  {(((insights.averageMood || 0) + (insights.averageEnergy || 0)) / 2).toFixed(1)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Out of 5.0</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Check-ins</CardTitle>
              <CardDescription>Your latest mood and energy logs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {logs.slice(0, 10).map((log) => {
                  const moodInfo = getMoodLabel(log.mood);
                  const energyInfo = getEnergyLabel(log.energy);
                  
                  return (
                    <div
                      key={log.id}
                      className="flex items-start justify-between p-4 rounded-lg border"
                      data-testid={`log-${log.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <Smile className="w-4 h-4 text-muted-foreground" />
                            <Badge className={moodInfo.color} data-testid={`badge-mood-${log.id}`}>
                              {log.mood} - {moodInfo.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Battery className="w-4 h-4 text-muted-foreground" />
                            <Badge className={energyInfo.color} data-testid={`badge-energy-${log.id}`}>
                              {log.energy} - {energyInfo.label}
                            </Badge>
                          </div>
                        </div>
                        {log.note && (
                          <p className="text-sm text-muted-foreground" data-testid={`text-note-${log.id}`}>
                            {log.note}
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground" data-testid={`text-date-${log.id}`}>
                        {format(new Date(log.date), 'MMM d, yyyy')}
                      </div>
                    </div>
                  );
                })}
                {logs.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No logs yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
