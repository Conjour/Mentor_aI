import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Activity, Heart, Moon, Dumbbell, TrendingUp, User, Link as LinkIcon, Unlink, RefreshCw, Play, ExternalLink } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";
import { Link } from "wouter";
import { useEffect, useRef } from "react";

// WHOOP Sport ID to Name Mapping
const WHOOP_SPORT_NAMES: Record<number, string> = {
  [-1]: 'Unknown Activity',
  [0]: 'Running',
  [1]: 'Cycling',
  [16]: 'Baseball',
  [17]: 'Basketball',
  [18]: 'Rowing',
  [19]: 'Fencing',
  [20]: 'Field Hockey',
  [21]: 'Football',
  [22]: 'Golf',
  [24]: 'Ice Hockey',
  [25]: 'Lacrosse',
  [27]: 'Rugby',
  [28]: 'Sailing',
  [29]: 'Skiing',
  [30]: 'Soccer',
  [31]: 'Softball',
  [32]: 'Squash',
  [33]: 'Swimming',
  [34]: 'Tennis',
  [35]: 'Track & Field',
  [36]: 'Volleyball',
  [37]: 'Water Polo',
  [38]: 'Wrestling',
  [39]: 'Boxing',
  [42]: 'Dance',
  [43]: 'Pilates',
  [44]: 'Yoga',
  [45]: 'Weightlifting',
  [47]: 'Cross Country Skiing',
  [48]: 'Functional Fitness',
  [49]: 'Duathlon',
  [51]: 'Gymnastics',
  [52]: 'Hiking',
  [53]: 'Horseback Riding',
  [55]: 'Kayaking',
  [56]: 'Martial Arts',
  [57]: 'Mountain Biking',
  [59]: 'Powerlifting',
  [60]: 'Rock Climbing',
  [61]: 'Paddleboarding',
  [62]: 'Triathlon',
  [63]: 'Walking',
  [64]: 'Surfing',
  [65]: 'Elliptical',
  [66]: 'Stairmaster',
  [70]: 'Meditation',
  [71]: 'Other',
  [73]: 'Diving',
  [74]: 'Operations - Tactical',
  [75]: 'Operations - Medical',
  [76]: 'Operations - Flying',
  [77]: 'Operations - Water',
  [82]: 'Ultimate',
  [83]: 'Climber',
  [84]: 'Jumping Rope',
  [85]: 'Australian Football',
  [86]: 'Skateboarding',
  [87]: 'Coaching',
  [88]: 'Ice Bath',
  [89]: 'Commuting',
  [90]: 'Gaming',
  [91]: 'Snowboarding',
  [92]: 'Motocross',
  [93]: 'Caddying',
  [94]: 'Obstacle Course Racing',
  [95]: 'Motor Racing',
  [96]: 'HIIT',
  [97]: 'Spin',
  [98]: 'Jiu Jitsu',
  [99]: 'Manual Labor',
  [100]: 'Cricket',
  [101]: 'Pickleball',
  [102]: 'Inline Skating',
  [103]: 'Box Fitness',
  [104]: 'Spikeball',
  [105]: 'Wheelchair Pushing',
  [106]: 'Paddle Tennis',
  [107]: 'Barre',
  [108]: 'Stage Performance',
  [109]: 'High Stress Work',
  [110]: 'Parkour',
  [111]: 'Gaelic Football',
  [112]: 'Hurling',
  [113]: 'Carnival',
  [121]: 'Massage Therapy',
  [123]: 'Functional Fitness', // Common for general training
  [125]: 'Watching Sports',
  [126]: 'Assault Bike',
  [127]: 'Kickboxing',
  [128]: 'Stretching',
  [230]: 'Table Tennis',
  [231]: 'Badminton',
  [232]: 'Netball',
  [233]: 'Sauna',
  [234]: 'Disc Golf',
  [235]: 'Yard Work',
  [236]: 'Air Compression',
  [237]: 'Percussive Massage',
  [238]: 'Paintball',
  [239]: 'Ice Skating',
  [240]: 'Handball',
};

// Get sport name from ID with fallback
function getSportName(sportId: number | null, sportName: string | null): string {
  if (sportName) return sportName;
  if (sportId !== null && sportId in WHOOP_SPORT_NAMES) {
    return WHOOP_SPORT_NAMES[sportId];
  }
  return 'Activity';
}

// Get activity description with strain context
function getActivityDescription(workout: { sportId?: number | null; sportName: string | null; strain: number | null }): string {
  const name = getSportName(workout.sportId ?? null, workout.sportName);
  
  if (workout.strain !== null) {
    const strainLevel = 
      workout.strain >= 18 ? 'High Intensity' :
      workout.strain >= 14 ? 'Moderate-High' :
      workout.strain >= 10 ? 'Moderate' :
      'Light';
    return `${name} • ${strainLevel}`;
  }
  
  return name;
}

type WhoopData = {
  recovery: Array<{
    id: string;
    score: number | null;
    hrv: number | null;
    restingHeartRate: number | null;
    createdAt: string;
  }>;
  sleep: Array<{
    id: string;
    start: string;
    end: string;
    duration: number | null;
    sleepPerformance: number | null;
    sleepEfficiency: number | null;
    timeLightSleep: number | null;
    timeSlowWaveSleep: number | null;
    timeRemSleep: number | null;
    timeAwake: number | null;
  }>;
  workouts: Array<{
    id: string;
    start: string;
    sportId: number | null;
    sportName: string | null;
    strain: number | null;
    averageHeartRate: number | null;
    maxHeartRate: number | null;
    kilojoules: number | null;
    distance: number | null;
  }>;
  cycles: Array<{
    id: string;
    start: string;
    strain: number | null;
    averageHeartRate: number | null;
  }>;
  bodyMeasurement: {
    heightMeters: number | null;
    weightKilograms: number | null;
    maxHeartRate: number | null;
  } | null;
};

export default function Whoop() {
  return <WhoopContent />;
}

function WhoopContent() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading } = useQuery<{ connected: boolean }>({
    queryKey: ['/api/whoop/status'],
  });

  const { data: whoopData, isLoading: dataLoading } = useQuery<WhoopData>({
    queryKey: ['/api/whoop/data'],
    enabled: status?.connected,
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/whoop/auth-url');
      const data = await res.json();
      window.location.href = data.authUrl;
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/whoop/disconnect');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/whoop/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/whoop/data'] });
      toast({
        title: "WHOOP Disconnected",
        description: "Your WHOOP account has been disconnected.",
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/whoop/sync');
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to sync WHOOP data');
      }
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/whoop/data'] });
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/advanced'] });
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/whoop-workouts'] });
      toast({
        title: "Sync Complete",
        description: `Synced ${data.synced.recovery} recoveries, ${data.synced.sleep} sleeps, ${data.synced.workouts} workouts`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message || "Failed to sync WHOOP data. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Check for OAuth errors in URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('whoop_error');
    const errorDescription = params.get('whoop_error_description');
    
    if (error) {
      const errorMessages: Record<string, string> = {
        'access_denied': 'You denied access to WHOOP. Please authorize the app to continue.',
        'no_code': 'Authorization failed - no code received from WHOOP.',
        'no_state': 'Authorization failed - invalid session state.',
        'invalid_state': 'Authorization failed - could not verify your session.',
        'config': 'WHOOP integration not configured. Please contact support.',
        'token_exchange': 'Failed to exchange authorization code for access token.',
        'callback': 'An error occurred during WHOOP authorization.',
      };
      
      const title = errorMessages[error] || `WHOOP Connection Error: ${error}`;
      const description = errorDescription || 'Please try connecting again.';
      
      toast({
        title,
        description,
        variant: "destructive",
      });
      
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
    
    // Check for successful connection
    const connected = params.get('connected');
    if (connected === 'true') {
      toast({
        title: "WHOOP Connected",
        description: "Your WHOOP account has been successfully connected!",
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [toast]);

  // Auto-sync on page load when connected
  const hasAutoSynced = useRef(false);
  useEffect(() => {
    if (status?.connected && !hasAutoSynced.current && !dataLoading) {
      hasAutoSynced.current = true;
      syncMutation.mutate();
    }
  }, [status?.connected, dataLoading]);

  const formatDuration = (ms: number | null) => {
    if (!ms) return "N/A";
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const formatDistance = (meters: number | null) => {
    if (!meters) return "N/A";
    const km = (meters / 1000).toFixed(2);
    return `${km} km`;
  };

  if (statusLoading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!status?.connected) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <Card className="border-2">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Activity className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl">Connect Your WHOOP</CardTitle>
            <CardDescription className="text-lg">
              Sync your WHOOP health data to track recovery, sleep, workouts, and performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <Heart className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold">Recovery Tracking</h4>
                  <p className="text-sm text-muted-foreground">HRV, resting heart rate, and recovery scores</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <Moon className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold">Sleep Analysis</h4>
                  <p className="text-sm text-muted-foreground">Sleep stages, efficiency, and performance</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <Dumbbell className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold">Workout Metrics</h4>
                  <p className="text-sm text-muted-foreground">Strain, heart rate, and activity data</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold">Daily Cycles</h4>
                  <p className="text-sm text-muted-foreground">Physiological cycles and strain tracking</p>
                </div>
              </div>
            </div>
            <Button
              onClick={() => connectMutation.mutate()}
              disabled={connectMutation.isPending}
              size="lg"
              className="w-full"
              data-testid="button-connect-whoop"
            >
              <LinkIcon className="mr-2 h-5 w-5" />
              {connectMutation.isPending ? "Connecting..." : "Connect WHOOP Account"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (dataLoading || !whoopData) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const recoveryChartData = whoopData.recovery.slice(0, 14).reverse().map(r => ({
    date: format(new Date(r.createdAt), 'MM/dd'),
    recovery: r.score,
    hrv: r.hrv,
    rhr: r.restingHeartRate,
  }));

  const sleepChartData = whoopData.sleep.slice(0, 14).reverse().map(s => ({
    date: format(new Date(s.start), 'MM/dd'),
    performance: s.sleepPerformance,
    efficiency: s.sleepEfficiency,
    hours: s.duration ? (s.duration / (1000 * 60 * 60)).toFixed(1) : null,
  }));

  const avgRecovery = whoopData.recovery.length > 0
    ? Math.round(whoopData.recovery.reduce((sum, r) => sum + (r.score || 0), 0) / whoopData.recovery.length)
    : 0;

  const avgHRV = whoopData.recovery.length > 0
    ? Math.round(whoopData.recovery.reduce((sum, r) => sum + (r.hrv || 0), 0) / whoopData.recovery.length)
    : 0;

  const avgSleep = whoopData.sleep.length > 0
    ? (whoopData.sleep.reduce((sum, s) => sum + (s.duration || 0), 0) / whoopData.sleep.length / (1000 * 60 * 60)).toFixed(1)
    : "0";

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">WHOOP Dashboard</h1>
          <p className="text-muted-foreground mt-2">Your health and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            data-testid="button-sync-whoop"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
            Sync Data
          </Button>
          <Button
            variant="outline"
            onClick={() => disconnectMutation.mutate()}
            disabled={disconnectMutation.isPending}
            data-testid="button-disconnect-whoop"
          >
            <Unlink className="mr-2 h-4 w-4" />
            Disconnect
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Recovery</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-recovery">{avgRecovery}%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg HRV</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-hrv">{avgHRV} ms</div>
            <p className="text-xs text-muted-foreground">Heart rate variability</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Sleep</CardTitle>
            <Moon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-sleep">{avgSleep}h</div>
            <p className="text-xs text-muted-foreground">Per night</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-workout-count">{whoopData.workouts.length}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {whoopData.bodyMeasurement && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Body Measurements
            </CardTitle>
          </CardHeader>
          <CardContent className="flex gap-8">
            {whoopData.bodyMeasurement.heightMeters && (
              <div>
                <p className="text-sm text-muted-foreground">Height</p>
                <p className="text-xl font-semibold" data-testid="text-height">
                  {(whoopData.bodyMeasurement.heightMeters * 100).toFixed(0)} cm
                </p>
              </div>
            )}
            {whoopData.bodyMeasurement.weightKilograms && (
              <div>
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="text-xl font-semibold" data-testid="text-weight">
                  {whoopData.bodyMeasurement.weightKilograms.toFixed(1)} kg
                </p>
              </div>
            )}
            {whoopData.bodyMeasurement.maxHeartRate && (
              <div>
                <p className="text-sm text-muted-foreground">Max HR</p>
                <p className="text-xl font-semibold" data-testid="text-max-hr">
                  {whoopData.bodyMeasurement.maxHeartRate} bpm
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recovery Trends</CardTitle>
            <CardDescription>14-day recovery score and HRV</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={recoveryChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="recovery" stroke="hsl(var(--primary))" strokeWidth={2} name="Recovery %" />
                <Line type="monotone" dataKey="hrv" stroke="hsl(var(--chart-2))" strokeWidth={2} name="HRV (ms)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sleep Performance</CardTitle>
            <CardDescription>14-day sleep quality metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sleepChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="performance" fill="hsl(var(--primary))" name="Performance %" />
                <Bar dataKey="efficiency" fill="hsl(var(--chart-3))" name="Efficiency %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Workouts</CardTitle>
          <CardDescription>Your latest training sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {whoopData.workouts.slice(0, 10).map((workout) => (
              <div key={workout.id} className="flex items-center justify-between p-3 rounded-lg border hover-elevate" data-testid={`workout-${workout.id}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Dumbbell className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{getActivityDescription(workout)}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(workout.start), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex gap-4 text-sm">
                  {workout.strain !== null && (
                    <div className="text-right">
                      <p className="text-muted-foreground">Strain</p>
                      <p className="font-semibold" data-testid={`strain-${workout.id}`}>{workout.strain.toFixed(1)}</p>
                    </div>
                  )}
                  {workout.averageHeartRate && (
                    <div className="text-right">
                      <p className="text-muted-foreground">Avg HR</p>
                      <p className="font-semibold">{workout.averageHeartRate} bpm</p>
                    </div>
                  )}
                  {workout.distance && (
                    <div className="text-right">
                      <p className="text-muted-foreground">Distance</p>
                      <p className="font-semibold">{formatDistance(workout.distance)}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {whoopData.workouts.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No workouts recorded yet</p>
            )}
          </div>
        </CardContent>
      </Card>

      {whoopData.workouts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recommended Exercises</CardTitle>
              <CardDescription>Based on your recent WHOOP workouts</CardDescription>
            </div>
            <Link href="/exercise-library">
              <Button variant="outline" size="sm" data-testid="button-view-all-exercises">
                <ExternalLink className="h-4 w-4 mr-2" />
                View All Exercises
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Discover exercises to complement your training based on your recent {whoopData.workouts[0]?.sportName || "workout"} activities
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/exercise-library">
                <Card className="cursor-pointer hover-elevate" data-testid="card-exercise-recommendation-strength">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Dumbbell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Strength Training</h4>
                      <p className="text-sm text-muted-foreground">Build muscle & power</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/exercise-library">
                <Card className="cursor-pointer hover-elevate" data-testid="card-exercise-recommendation-cardio">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-chart-2/10">
                      <Activity className="h-5 w-5 text-chart-2" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Cardio Exercises</h4>
                      <p className="text-sm text-muted-foreground">Improve endurance</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/exercise-library">
                <Card className="cursor-pointer hover-elevate" data-testid="card-exercise-recommendation-recovery">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-chart-3/10">
                      <Heart className="h-5 w-5 text-chart-3" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Recovery & Flexibility</h4>
                      <p className="text-sm text-muted-foreground">Stretch & recover</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/exercise-library">
                <Card className="cursor-pointer hover-elevate" data-testid="card-exercise-recommendation-core">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-chart-4/10">
                      <TrendingUp className="h-5 w-5 text-chart-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Core & Stability</h4>
                      <p className="text-sm text-muted-foreground">Strengthen your foundation</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Sleep Sessions</CardTitle>
          <CardDescription>Your latest sleep data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {whoopData.sleep.slice(0, 7).map((sleep) => (
              <div key={sleep.id} className="flex items-center justify-between p-3 rounded-lg border hover-elevate" data-testid={`sleep-${sleep.id}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Moon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{format(new Date(sleep.start), 'MMM dd, yyyy')}</p>
                    <p className="text-sm text-muted-foreground">{formatDuration(sleep.duration)}</p>
                  </div>
                </div>
                <div className="flex gap-4 text-sm">
                  {sleep.sleepPerformance !== null && (
                    <div className="text-right">
                      <p className="text-muted-foreground">Performance</p>
                      <Badge variant={sleep.sleepPerformance >= 85 ? "default" : "secondary"}>
                        {sleep.sleepPerformance}%
                      </Badge>
                    </div>
                  )}
                  {sleep.sleepEfficiency !== null && (
                    <div className="text-right">
                      <p className="text-muted-foreground">Efficiency</p>
                      <Badge variant={sleep.sleepEfficiency >= 90 ? "default" : "secondary"}>
                        {sleep.sleepEfficiency}%
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {whoopData.sleep.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No sleep data available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
