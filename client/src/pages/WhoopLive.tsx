import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Heart, Moon, Zap, TrendingUp, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { PremiumFeatureGate } from "@/components/PremiumBadge";

interface WhoopRecovery {
  id: number;
  userId: string;
  cycleId: string;
  sleepId: string | null;
  score: number | null;
  hrv: number | null;
  restingHeartRate: number | null;
  createdAt: string;
}

interface WhoopSleep {
  id: string;
  userId: string;
  start: string;
  end: string;
  duration: number | null;
  sleepPerformance: number | null;
  sleepConsistency: number | null;
  sleepEfficiency: number | null;
}

interface WhoopWorkout {
  id: string;
  userId: string;
  start: string;
  end: string;
  sportId: number | null;
  sportName: string | null;
  strain: number | null;
  averageHeartRate: number | null;
  maxHeartRate: number | null;
  kilojoules: number | null;
}

interface WhoopCycle {
  id: string;
  userId: string;
  start: string;
  end: string | null;
  strain: number | null;
  kilojoules: number | null;
  averageHeartRate: number | null;
  maxHeartRate: number | null;
}

interface WhoopData {
  recovery: WhoopRecovery[];
  sleep: WhoopSleep[];
  workouts: WhoopWorkout[];
  cycles: WhoopCycle[];
  bodyMeasurement: any;
}

export default function WhoopLive() {
  return (
    <PremiumFeatureGate>
      <WhoopLiveContent />
    </PremiumFeatureGate>
  );
}

function WhoopLiveContent() {
  const { user } = useAuth();
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: whoopData, isLoading, refetch } = useQuery<WhoopData>({
    queryKey: ['/api/whoop/data'],
    refetchInterval: autoRefresh ? 5000 : false, // Auto-refresh every 5 seconds
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (whoopData) {
      setLastUpdate(new Date());
    }
  }, [whoopData]);

  const latestRecovery = whoopData?.recovery?.[0];
  const latestSleep = whoopData?.sleep?.[0];
  const latestWorkout = whoopData?.workouts?.[0];
  const latestCycle = whoopData?.cycles?.[0];

  const getScoreColor = (score: number | null | undefined) => {
    if (!score) return "text-muted-foreground";
    if (score >= 67) return "text-green-500";
    if (score >= 34) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              WHOOP Live Data
            </h1>
            <p className="text-muted-foreground mt-1">Real-time health metrics streaming</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Last updated: {format(lastUpdate, 'HH:mm:ss')}
              </span>
            </div>
            <Badge 
              variant={autoRefresh ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setAutoRefresh(!autoRefresh)}
              data-testid="badge-auto-refresh"
            >
              {autoRefresh ? (
                <>
                  <Activity className="w-3 h-3 mr-1 animate-pulse" />
                  Live
                </>
              ) : (
                "Paused"
              )}
            </Badge>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading WHOOP data...</p>
          </div>
        ) : !whoopData || (!latestRecovery && !latestSleep && !latestWorkout) ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No WHOOP data available. Please sync your data first.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Latest Recovery */}
            {latestRecovery && (
              <Card className="border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-primary" />
                      <CardTitle>Latest Recovery</CardTitle>
                    </div>
                    <Badge variant="outline" data-testid="badge-recovery-time">
                      {format(new Date(latestRecovery.createdAt), 'MMM d, HH:mm')}
                    </Badge>
                  </div>
                  <CardDescription>Your most recent recovery metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Recovery Score</p>
                      <p className={`text-4xl font-bold ${getScoreColor(latestRecovery.score)}`} data-testid="text-recovery-score">
                        {latestRecovery.score ?? '--'}%
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">HRV (ms)</p>
                      <p className="text-4xl font-bold" data-testid="text-hrv">
                        {latestRecovery.hrv ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Resting HR (bpm)</p>
                      <p className="text-4xl font-bold" data-testid="text-resting-hr">
                        {latestRecovery.restingHeartRate ?? '--'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Latest Sleep */}
            {latestSleep && (
              <Card className="border-l-4 border-l-purple-500">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Moon className="w-5 h-5 text-purple-500" />
                      <CardTitle>Latest Sleep</CardTitle>
                    </div>
                    <Badge variant="outline" data-testid="badge-sleep-time">
                      {format(new Date(latestSleep.end), 'MMM d, HH:mm')}
                    </Badge>
                  </div>
                  <CardDescription>Your most recent sleep session</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Performance</p>
                      <p className={`text-3xl font-bold ${getScoreColor(latestSleep.sleepPerformance)}`} data-testid="text-sleep-performance">
                        {latestSleep.sleepPerformance ?? '--'}%
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Efficiency</p>
                      <p className={`text-3xl font-bold ${getScoreColor(latestSleep.sleepEfficiency)}`} data-testid="text-sleep-efficiency">
                        {latestSleep.sleepEfficiency ?? '--'}%
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Consistency</p>
                      <p className={`text-3xl font-bold ${getScoreColor(latestSleep.sleepConsistency)}`} data-testid="text-sleep-consistency">
                        {latestSleep.sleepConsistency ?? '--'}%
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="text-3xl font-bold" data-testid="text-sleep-duration">
                        {latestSleep.duration ? `${Math.round(latestSleep.duration / 60000 / 60)}h` : '--'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Latest Workout */}
            {latestWorkout && (
              <Card className="border-l-4 border-l-orange-500">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-orange-500" />
                      <CardTitle>Latest Workout</CardTitle>
                    </div>
                    <Badge variant="outline" data-testid="badge-workout-time">
                      {format(new Date(latestWorkout.end), 'MMM d, HH:mm')}
                    </Badge>
                  </div>
                  <CardDescription>{latestWorkout.sportName || 'Activity'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Strain</p>
                      <p className="text-3xl font-bold" data-testid="text-workout-strain">
                        {latestWorkout.strain?.toFixed(1) ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Avg HR</p>
                      <p className="text-3xl font-bold" data-testid="text-workout-avg-hr">
                        {latestWorkout.averageHeartRate ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Max HR</p>
                      <p className="text-3xl font-bold" data-testid="text-workout-max-hr">
                        {latestWorkout.maxHeartRate ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Calories</p>
                      <p className="text-3xl font-bold" data-testid="text-workout-calories">
                        {latestWorkout.kilojoules ? Math.round(latestWorkout.kilojoules * 0.239) : '--'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Latest Cycle */}
            {latestCycle && (
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-500" />
                      <CardTitle>Current Cycle</CardTitle>
                    </div>
                    <Badge variant="outline" data-testid="badge-cycle-status">
                      {latestCycle.end ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>
                  <CardDescription>
                    {format(new Date(latestCycle.start), 'MMM d, HH:mm')} - {latestCycle.end ? format(new Date(latestCycle.end), 'MMM d, HH:mm') : 'Now'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Strain</p>
                      <p className="text-3xl font-bold" data-testid="text-cycle-strain">
                        {latestCycle.strain?.toFixed(1) ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Avg HR</p>
                      <p className="text-3xl font-bold" data-testid="text-cycle-avg-hr">
                        {latestCycle.averageHeartRate ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Max HR</p>
                      <p className="text-3xl font-bold" data-testid="text-cycle-max-hr">
                        {latestCycle.maxHeartRate ?? '--'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Energy</p>
                      <p className="text-3xl font-bold" data-testid="text-cycle-energy">
                        {latestCycle.kilojoules ? Math.round(latestCycle.kilojoules * 0.239) : '--'} cal
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Data Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Data Summary</CardTitle>
                <CardDescription>Total records received from WHOOP</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <p className="text-2xl font-bold text-primary" data-testid="text-count-recovery">
                      {whoopData?.recovery?.length ?? 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Recovery</p>
                  </div>
                  <div className="text-center p-4 bg-purple-500/10 rounded-lg">
                    <p className="text-2xl font-bold text-purple-500" data-testid="text-count-sleep">
                      {whoopData?.sleep?.length ?? 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Sleep</p>
                  </div>
                  <div className="text-center p-4 bg-orange-500/10 rounded-lg">
                    <p className="text-2xl font-bold text-orange-500" data-testid="text-count-workouts">
                      {whoopData?.workouts?.length ?? 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Workouts</p>
                  </div>
                  <div className="text-center p-4 bg-blue-500/10 rounded-lg">
                    <p className="text-2xl font-bold text-blue-500" data-testid="text-count-cycles">
                      {whoopData?.cycles?.length ?? 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Cycles</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
