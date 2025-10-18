import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, TrendingUp, TrendingDown, Minus, RefreshCw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, subDays } from "date-fns";
import { PremiumFeatureGate } from "@/components/PremiumBadge";

interface TrainingLoadData {
  id: string;
  userId: string;
  date: string;
  acuteLoad: number;
  chronicLoad: number;
  trainingStressBalance: number;
  dailyStrain: number;
  recoveryScore: number | null;
  recommendation: string | null;
  createdAt: Date;
}

export default function TrainingLoad() {
  return (
    <PremiumFeatureGate>
      <TrainingLoadContent />
    </PremiumFeatureGate>
  );
}

function TrainingLoadContent() {
  const { user } = useAuth();
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = subDays(new Date(), 30).toISOString().split('T')[0];

  const { data: trainingLoadData, isLoading } = useQuery<TrainingLoadData[]>({
    queryKey: ['/api/users', user?.id, 'training-load'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/training-load?startDate=${startDate}&endDate=${endDate}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch training load');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const calculateMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/users/${user?.id}/training-load/calculate`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'training-load'] });
    },
  });

  const latestData = trainingLoadData?.[0];
  const chartData = trainingLoadData?.slice().reverse().map(item => ({
    date: format(new Date(item.date), 'MMM dd'),
    ATL: Number(item.acuteLoad.toFixed(1)),
    CTL: Number(item.chronicLoad.toFixed(1)),
    TSB: Number(item.trainingStressBalance.toFixed(1)),
  })) || [];

  const getTSBColor = (tsb: number) => {
    if (tsb > 5) return "text-green-600 dark:text-green-400";
    if (tsb >= 0) return "text-blue-600 dark:text-blue-400";
    if (tsb >= -5) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getTSBBadgeVariant = (tsb: number): "default" | "secondary" | "destructive" | "outline" => {
    if (tsb > 5) return "default";
    if (tsb >= 0) return "secondary";
    if (tsb >= -5) return "outline";
    return "destructive";
  };

  const getTSBIcon = (tsb: number) => {
    if (tsb > 0) return <TrendingUp className="w-4 h-4" />;
    if (tsb < 0) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Training Load Analysis</h1>
          <p className="text-muted-foreground">
            Track your training load and optimize recovery
          </p>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="heading-training-load">Training Load Analysis</h1>
          <p className="text-muted-foreground">
            Track your training load and optimize recovery
          </p>
        </div>
        <Button
          onClick={() => calculateMutation.mutate()}
          disabled={calculateMutation.isPending}
          data-testid="button-calculate-training-load"
        >
          {calculateMutation.isPending && <RefreshCw className="w-4 h-4 mr-2 animate-spin" />}
          {calculateMutation.isPending ? "Calculating..." : "Calculate Load"}
        </Button>
      </div>

      {latestData && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card data-testid="card-atl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Acute Training Load (ATL)
                </CardTitle>
                <Activity className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="value-atl">
                  {latestData.acuteLoad.toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">
                  7-day average strain
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-ctl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Chronic Training Load (CTL)
                </CardTitle>
                <Activity className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="value-ctl">
                  {latestData.chronicLoad.toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">
                  42-day fitness baseline
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-tsb">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Training Stress Balance (TSB)
                </CardTitle>
                {getTSBIcon(latestData.trainingStressBalance)}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getTSBColor(latestData.trainingStressBalance)}`} data-testid="value-tsb">
                  {latestData.trainingStressBalance > 0 ? '+' : ''}{latestData.trainingStressBalance.toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Recovery indicator
                </p>
              </CardContent>
            </Card>
          </div>

          {latestData.recommendation && (
            <Card data-testid="card-recommendation">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Recommendation
                  <Badge 
                    variant={getTSBBadgeVariant(latestData.trainingStressBalance)} 
                    data-testid="badge-tsb-status"
                  >
                    {latestData.trainingStressBalance > 5 ? 'Fresh' : 
                     latestData.trainingStressBalance >= 0 ? 'Balanced' :
                     latestData.trainingStressBalance >= -5 ? 'Fatigued' : 'Overtrained'}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Based on your training stress balance{latestData.recoveryScore !== null && ' and WHOOP recovery'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-lg" data-testid="text-recommendation">
                  {latestData.recommendation}
                </p>
                {latestData.recoveryScore !== null && (
                  <p className="text-sm text-muted-foreground mt-2" data-testid="text-recovery-score">
                    WHOOP Recovery Score: {latestData.recoveryScore}%
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {chartData.length > 0 && (
            <Card data-testid="card-chart">
              <CardHeader>
                <CardTitle>Training Load Trends</CardTitle>
                <CardDescription>
                  Last 30 days of training load metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="date" 
                      className="text-xs"
                      tick={{ fill: 'currentColor' }}
                    />
                    <YAxis 
                      className="text-xs"
                      tick={{ fill: 'currentColor' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="ATL" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="Acute Load (7d)"
                      dot={{ fill: '#ef4444' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="CTL" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Chronic Load (42d)"
                      dot={{ fill: '#3b82f6' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="TSB" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Stress Balance"
                      dot={{ fill: '#10b981' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!latestData && !isLoading && (
        <Card data-testid="card-no-data">
          <CardHeader>
            <CardTitle>No Training Load Data</CardTitle>
            <CardDescription>
              Calculate your training load to get started with analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Training load analysis combines data from WHOOP strain, Strava activities, 
              and workout performance to provide insights into your training stress and recovery needs.
            </p>
            <Button
              onClick={() => calculateMutation.mutate()}
              disabled={calculateMutation.isPending}
              data-testid="button-initial-calculate"
            >
              {calculateMutation.isPending && <RefreshCw className="w-4 h-4 mr-2 animate-spin" />}
              {calculateMutation.isPending ? "Calculating..." : "Calculate Training Load"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
