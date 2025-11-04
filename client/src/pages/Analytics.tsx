import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, TrendingDown, Activity, Heart, Dumbbell, Apple, Brain, Zap, Calendar, Flame, Droplet, Snowflake } from "lucide-react";
import { format, subDays, parseISO } from "date-fns";

export default function Analytics() {
  const { user } = useAuth();

  const { data: trainingLoad } = useQuery({
    queryKey: [`/api/users/${user?.id}/training-load`],
    enabled: !!user?.id,
  });

  const { data: moodLogs } = useQuery({
    queryKey: [`/api/users/${user?.id}/mood-logs`],
    enabled: !!user?.id,
  });

  const { data: whoopData } = useQuery({
    queryKey: ['/api/whoop/data'],
    enabled: !!user?.id,
  });

  const { data: foodLogs } = useQuery({
    queryKey: [`/api/users/${user?.id}/food-logs`],
    enabled: !!user?.id,
  });

  const { data: habits } = useQuery({
    queryKey: [`/api/users/${user?.id}/habits`],
    enabled: !!user?.id,
  });

  const { data: workoutSessions } = useQuery({
    queryKey: [`/api/users/${user?.id}/workout-sessions`],
    enabled: !!user?.id,
  });

  const { data: fastingSessions } = useQuery({
    queryKey: [`/api/users/${user?.id}/fasting-sessions`],
    enabled: !!user?.id,
  });

  const { data: therapySessions } = useQuery({
    queryKey: [`/api/users/${user?.id}/therapy-sessions`],
    enabled: !!user?.id,
  });

  const { data: biomarkers } = useQuery({
    queryKey: [`/api/users/${user?.id}/biomarkers`],
    enabled: !!user?.id,
  });

  const { data: correlationData, isLoading: correlationLoading } = useQuery({
    queryKey: ['/api/analytics/correlation-matrix', '90'],
    enabled: !!user?.id,
  });

  // Process training load data for charts
  const trainingLoadChartData = (trainingLoad || [])
    .slice(-30)
    .map((load: any) => ({
      date: format(parseISO(load.date), 'MMM dd'),
      ATL: Math.round(load.acuteLoad * 10) / 10,
      CTL: Math.round(load.chronicLoad * 10) / 10,
      TSB: Math.round(load.trainingStressBalance * 10) / 10,
      strain: load.dailyStrain,
    }));

  // Process mood data
  const moodChartData = (moodLogs || [])
    .slice(-30)
    .map((log: any) => ({
      date: format(parseISO(log.date), 'MMM dd'),
      mood: log.mood,
      energy: log.energy,
    }));

  // Process recovery data
  const recoveryChartData = (whoopData?.recovery || [])
    .slice(-14)
    .map((recovery: any) => ({
      date: format(parseISO(recovery.createdAt), 'MMM dd'),
      score: recovery.recoveryScore,
      hrv: recovery.hrvRmssd,
      rhr: recovery.restingHeartRate,
    }));

  // Calculate nutrition trends (last 7 days)
  const nutritionData = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const dayLogs = (foodLogs || []).filter((log: any) => 
      format(parseISO(log.loggedAt), 'yyyy-MM-dd') === date
    );
    
    return {
      date: format(parseISO(date), 'MMM dd'),
      calories: dayLogs.reduce((sum: number, log: any) => sum + (log.calories || 0), 0),
      protein: dayLogs.reduce((sum: number, log: any) => sum + (log.protein || 0), 0),
      carbs: dayLogs.reduce((sum: number, log: any) => sum + (log.carbs || 0), 0),
      fat: dayLogs.reduce((sum: number, log: any) => sum + (log.fat || 0), 0),
    };
  });

  // Calculate workout completion rate (last 30 days)
  const last30Days = Array.from({ length: 30 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'));
  const completedDays = new Set(
    (workoutSessions || [])
      .filter((session: any) => session.completedAt)
      .map((session: any) => format(parseISO(session.completedAt), 'yyyy-MM-dd'))
  );
  const workoutCompletionRate = Math.round((completedDays.size / 30) * 100);

  // Calculate habit streak data
  const habitStreakData = (habits || []).map((habit: any) => ({
    name: habit.name,
    streak: habit.currentStreak || 0,
  })).slice(0, 5);

  // Stats cards data
  const statsData = [
    {
      title: "Workout Completion",
      value: `${workoutCompletionRate}%`,
      icon: Dumbbell,
      trend: workoutCompletionRate >= 70 ? "up" : "down",
      description: "Last 30 days",
    },
    {
      title: "Avg Recovery Score",
      value: whoopData?.recovery?.length > 0 
        ? Math.round(whoopData.recovery.slice(-7).reduce((sum: number, r: any) => sum + r.recoveryScore, 0) / Math.min(7, whoopData.recovery.length))
        : "N/A",
      icon: Heart,
      trend: "stable",
      description: "Last 7 days",
    },
    {
      title: "Training Load (TSB)",
      value: trainingLoad?.length > 0 
        ? Math.round(trainingLoad[trainingLoad.length - 1].trainingStressBalance)
        : "N/A",
      icon: Activity,
      trend: trainingLoad?.length > 0 && trainingLoad[trainingLoad.length - 1].trainingStressBalance > -10 ? "up" : "down",
      description: "Current status",
    },
    {
      title: "Avg Daily Calories",
      value: nutritionData.length > 0
        ? Math.round(nutritionData.reduce((sum, d) => sum + d.calories, 0) / nutritionData.length)
        : "N/A",
      icon: Apple,
      trend: "stable",
      description: "Last 7 days",
    },
  ];

  // Macro distribution (last 7 days total)
  const totalMacros = nutritionData.reduce((acc, day) => ({
    protein: acc.protein + day.protein,
    carbs: acc.carbs + day.carbs,
    fat: acc.fat + day.fat,
  }), { protein: 0, carbs: 0, fat: 0 });

  const macroData = [
    { name: 'Protein', value: totalMacros.protein, color: '#0ea5e9' },
    { name: 'Carbs', value: totalMacros.carbs, color: '#8b5cf6' },
    { name: 'Fat', value: totalMacros.fat, color: '#f59e0b' },
  ].filter(item => item.value > 0);

  // Biohacking Analytics

  // Fasting Statistics
  const completedFasts = (fastingSessions || []).filter((s: any) => s.endedAt);
  const avgFastDuration = completedFasts.length > 0
    ? Math.round(completedFasts.reduce((sum: number, s: any) => {
        const start = new Date(s.startedAt);
        const end = new Date(s.endedAt);
        return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      }, 0) / completedFasts.length)
    : 0;
  const longestFast = completedFasts.length > 0
    ? Math.max(...completedFasts.map((s: any) => {
        const start = new Date(s.startedAt);
        const end = new Date(s.endedAt);
        return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      }))
    : 0;

  // Therapy Statistics
  const last30Therapies = (therapySessions || []).filter((s: any) => {
    const sessionDate = new Date(s.date);
    return sessionDate >= subDays(new Date(), 30);
  });
  const avgRecoveryImpact = last30Therapies.length > 0
    ? Math.round((last30Therapies.reduce((sum: number, s: any) => sum + (s.recoveryImpact || 0), 0) / last30Therapies.length) * 10) / 10
    : 0;

  // Calculate sessions per day for therapy sessions
  const therapySessionsPerDay = (() => {
    if (!therapySessions || therapySessions.length === 0) return 0;
    
    const dates = therapySessions.map((s: any) => new Date(s.date).getTime());
    const minDate = Math.min(...dates);
    const maxDate = Math.max(...dates);
    const daysDiff = Math.floor((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1;
    
    return daysDiff > 0 ? (therapySessions.length / daysDiff).toFixed(2) : 0;
  })();

  // Therapy type breakdown
  const therapyTypeData = ['ice_bath', 'cold_shower', 'sauna', 'hot_tub', 'contrast'].map(type => {
    const count = (therapySessions || []).filter((s: any) => s.type === type).length;
    return {
      name: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value: count,
    };
  }).filter(item => item.value > 0);

  // Biomarker Trends (last 30 days)
  const hrvBiomarkers = (biomarkers || [])
    .filter((b: any) => b.type === 'hrv')
    .slice(-30)
    .map((b: any) => ({
      date: format(parseISO(b.date), 'MMM dd'),
      value: b.value,
    }));

  const glucoseBiomarkers = (biomarkers || [])
    .filter((b: any) => b.type === 'glucose')
    .slice(-30)
    .map((b: any) => ({
      date: format(parseISO(b.date), 'MMM dd'),
      value: b.value,
    }));

  const ketonesBiomarkers = (biomarkers || [])
    .filter((b: any) => b.type === 'ketones')
    .slice(-30)
    .map((b: any) => ({
      date: format(parseISO(b.date), 'MMM dd'),
      value: b.value,
    }));

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Analytics & Insights</h1>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsData.map((stat, index) => (
          <Card key={index} data-testid={`card-stat-${index}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {stat.trend === "up" && <TrendingUp className="h-3 w-3 text-green-500" />}
                {stat.trend === "down" && <TrendingDown className="h-3 w-3 text-red-500" />}
                <span>{stat.description}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="training" className="space-y-4">
        <TabsList>
          <TabsTrigger value="training" data-testid="tab-training">Training Load</TabsTrigger>
          <TabsTrigger value="recovery" data-testid="tab-recovery">Recovery</TabsTrigger>
          <TabsTrigger value="nutrition" data-testid="tab-nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="mood" data-testid="tab-mood">Mood & Energy</TabsTrigger>
          <TabsTrigger value="habits" data-testid="tab-habits">Habits</TabsTrigger>
          <TabsTrigger value="biohacking" data-testid="tab-biohacking">Biohacking</TabsTrigger>
          <TabsTrigger value="correlations" data-testid="tab-correlations">Correlations</TabsTrigger>
        </TabsList>

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Training Load Trend (30 Days)</CardTitle>
              <CardDescription>ATL (Acute), CTL (Chronic), and TSB (Training Stress Balance)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trainingLoadChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="ATL" stroke="#0ea5e9" strokeWidth={2} />
                  <Line type="monotone" dataKey="CTL" stroke="#8b5cf6" strokeWidth={2} />
                  <Line type="monotone" dataKey="TSB" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recovery" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recovery Score Trend (14 Days)</CardTitle>
              <CardDescription>WHOOP recovery data and metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={recoveryChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} name="Recovery Score" />
                  <Line type="monotone" dataKey="hrv" stroke="#8b5cf6" strokeWidth={2} name="HRV" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Calorie Intake (7 Days)</CardTitle>
                <CardDescription>Track your nutrition consistency</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={nutritionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="calories" fill="#0ea5e9" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Macro Distribution (7 Days)</CardTitle>
                <CardDescription>Protein, carbs, and fat breakdown</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                {macroData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={macroData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: ${Math.round(entry.value)}g`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground">No nutrition data available</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mood" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mood & Energy Trend (30 Days)</CardTitle>
              <CardDescription>Track your mental and physical state</CardDescription>
            </CardHeader>
            <CardContent>
              {moodChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={moodChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[1, 5]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="mood" stroke="#0ea5e9" strokeWidth={2} name="Mood" />
                    <Line type="monotone" dataKey="energy" stroke="#f59e0b" strokeWidth={2} name="Energy" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-center py-8">No mood data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="habits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Habit Streaks</CardTitle>
              <CardDescription>Your top performing habits</CardDescription>
            </CardHeader>
            <CardContent>
              {habitStreakData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={habitStreakData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} />
                    <Tooltip />
                    <Bar dataKey="streak" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-center py-8">No habit data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="biohacking" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Fasts</CardTitle>
                <Flame className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedFasts.length}</div>
                <p className="text-xs text-muted-foreground">Completed sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Fast Duration</CardTitle>
                <Flame className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgFastDuration}h</div>
                <p className="text-xs text-muted-foreground">Longest: {Math.round(longestFast)}h</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Therapy Sessions/Day</CardTitle>
                <Droplet className="h-4 w-4 text-teal-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-sessions-per-day">{therapySessionsPerDay}</div>
                <p className="text-xs text-muted-foreground">Average frequency</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Recovery Impact</CardTitle>
                <Snowflake className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgRecoveryImpact}/10</div>
                <p className="text-xs text-muted-foreground">Last 30 therapy sessions</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Therapy Sessions Breakdown</CardTitle>
                <CardDescription>Distribution of cold/heat therapy types</CardDescription>
              </CardHeader>
              <CardContent>
                {therapyTypeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={therapyTypeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0ea5e9" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No therapy data available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>HRV Trend (30 Days)</CardTitle>
                <CardDescription>Heart Rate Variability biomarker tracking</CardDescription>
              </CardHeader>
              <CardContent>
                {hrvBiomarkers.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={hrvBiomarkers}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} name="HRV (ms)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No HRV data available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Blood Glucose Trend (30 Days)</CardTitle>
                <CardDescription>Blood glucose biomarker tracking</CardDescription>
              </CardHeader>
              <CardContent>
                {glucoseBiomarkers.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={glucoseBiomarkers}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2} name="Glucose (mg/dL)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No glucose data available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Blood Ketones Trend (30 Days)</CardTitle>
                <CardDescription>Blood ketone biomarker tracking</CardDescription>
              </CardHeader>
              <CardContent>
                {ketonesBiomarkers.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={ketonesBiomarkers}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#a855f7" strokeWidth={2} name="Ketones (mmol/L)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No ketone data available</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="correlations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Health Metrics Correlation Matrix</CardTitle>
              <CardDescription>
                Discover relationships between different health metrics (90-day analysis)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {correlationLoading ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">Loading correlation data...</p>
                </div>
              ) : correlationData?.strongCorrelations?.length > 0 ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Strongest Correlations</h3>
                    <div className="space-y-3">
                      {correlationData.strongCorrelations.map((corr: any, index: number) => {
                        const corrValue = (corr.correlation * 100).toFixed(0);
                        const absCorr = Math.abs(corr.correlation);
                        const bgColor = corr.direction === 'positive' 
                          ? absCorr > 0.7 ? 'bg-green-500/10 border-green-500/30' : 'bg-green-500/5 border-green-500/20'
                          : absCorr > 0.7 ? 'bg-red-500/10 border-red-500/30' : 'bg-red-500/5 border-red-500/20';
                        
                        return (
                          <div key={index} className={`p-4 rounded-lg border ${bgColor}`} data-testid={`correlation-${index}`}>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex-1">
                                <div className="font-medium">
                                  {corr.metric1} ↔ {corr.metric2}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {corr.strength === 'strong' ? 'Strong' : 'Moderate'} {corr.direction} correlation
                                  ({corr.sampleSize} data points)
                                </div>
                              </div>
                              <div className={`text-2xl font-bold ${corr.direction === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                                {corr.direction === 'positive' ? '+' : ''}{corrValue}%
                              </div>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${corr.direction === 'positive' ? 'bg-green-500' : 'bg-red-500'}`}
                                style={{ width: `${absCorr * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h3 className="text-lg font-semibold mb-3">What This Means</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-green-500" />
                            Positive Correlations
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                          When one metric increases, the other tends to increase too. For example, better sleep quality often correlates with higher energy levels.
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-red-500" />
                            Negative Correlations
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                          When one metric increases, the other tends to decrease. For example, higher stress levels often correlate with lower sleep quality.
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div className="pt-4">
                    <p className="text-xs text-muted-foreground text-center">
                      Based on {correlationData.dataPoints} days of health data over the last {correlationData.periodDays} days
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Not Enough Data Yet</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Keep tracking your health metrics! Once you have at least 5 days of data across multiple metrics, 
                    we'll show you powerful insights about how different aspects of your health influence each other.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
