import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, AlertTriangle, Activity, Brain, LineChart, Target, Zap, Heart, Moon, Dumbbell, Apple } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

type AnalyticsData = {
  recoveryImpact: number;
  sleepQuality: number;
  sleepDetails: {
    avgHours: number;
    efficiency: number;
  };
  trainingLoad: {
    atl: number;
    ctl: number;
    tsb: number;
    status: string;
  };
  hrvTrend: {
    current: number;
    previous: number;
    changePercent: number;
    progressPercent: number;
  };
  injuryRisk: {
    score: number;
    level: string;
  };
  performanceForecast: {
    level: string;
    optimalDays: string[];
  };
  dataCollectionPeriod: {
    days: number;
    description: string;
  };
  insights: Array<{
    type: string;
    title: string;
    description: string;
    severity: string;
  }>;
};

export default function AdvancedAnalytics() {
  const { user } = useAuth();

  // Fetch analytics data
  const { data: analytics, isLoading, isError } = useQuery<AnalyticsData>({
    queryKey: ['/api/analytics'],
    enabled: !!user?.id,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold">Advanced Analytics</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Data-driven insights and predictions</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !analytics) {
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold">Advanced Analytics</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Data-driven insights and predictions</p>
          </div>
        </div>
        <Card className="p-12 text-center">
          <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">Unable to load analytics</h3>
          <p className="text-sm text-muted-foreground">
            Please try again later or ensure you have sufficient data tracked.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold break-words" data-testid="heading-advanced-analytics">
            Advanced Analytics
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base" data-testid="text-subtitle">
            Data-driven insights and predictive analytics
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="correlations" data-testid="tab-correlations">Correlations</TabsTrigger>
          <TabsTrigger value="predictions" data-testid="tab-predictions">Predictions</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Recovery Impact Score */}
            <Card className="p-6" data-testid="card-recovery-impact">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  <h3 className="font-semibold">Recovery Impact</h3>
                </div>
                <Badge variant="default">{analytics.recoveryImpact}%</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Your recovery strongly predicts workout performance
              </p>
              <Progress value={analytics.recoveryImpact} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {analytics.dataCollectionPeriod.description}
              </p>
            </Card>

            {/* Sleep Quality Index */}
            <Card className="p-6" data-testid="card-sleep-quality">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Moon className="h-5 w-5 text-blue-500" />
                  <h3 className="font-semibold">Sleep Quality</h3>
                </div>
                <Badge variant="default">{analytics.sleepQuality}%</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Excellent sleep consistency and efficiency
              </p>
              <Progress value={analytics.sleepQuality} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {analytics.sleepDetails.avgHours} hrs avg, {analytics.sleepDetails.efficiency}% efficiency
              </p>
            </Card>

            {/* Training Load Balance */}
            <Card className="p-6" data-testid="card-training-load">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-teal-500" />
                  <h3 className="font-semibold">Training Load</h3>
                </div>
                <Badge variant="outline">{analytics.trainingLoad.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Balanced acute and chronic training load
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>ATL: {analytics.trainingLoad.atl}</span>
                  <span>CTL: {analytics.trainingLoad.ctl}</span>
                  <span>TSB: +{analytics.trainingLoad.tsb}</span>
                </div>
              </div>
            </Card>

            {/* HRV Trend */}
            <Card className="p-6" data-testid="card-hrv-trend">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">HRV Trend</h3>
                </div>
                <Badge variant="default" className="bg-green-500">+{analytics.hrvTrend.changePercent}%</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Heart rate variability improving over 30 days
              </p>
              <Progress value={analytics.hrvTrend.progressPercent} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Avg: {analytics.hrvTrend.current}ms (↑ from {analytics.hrvTrend.previous}ms)
              </p>
            </Card>

            {/* Injury Risk */}
            <Card className="p-6 border-orange-200 dark:border-orange-800" data-testid="card-injury-risk">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  <h3 className="font-semibold">Injury Risk</h3>
                </div>
                <Badge variant="outline" className="border-orange-500 text-orange-500">{analytics.injuryRisk.level}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Current training load and recovery are well balanced
              </p>
              <Progress value={analytics.injuryRisk.score} className="h-2 bg-orange-100" />
              <p className="text-xs text-muted-foreground mt-2">
                Risk Score: {analytics.injuryRisk.score}/100
              </p>
            </Card>

            {/* Performance Forecast */}
            <Card className="p-6" data-testid="card-performance-forecast">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">Performance Forecast</h3>
                </div>
                <Badge variant="default" className="bg-purple-500">{analytics.performanceForecast.level}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Next 7 days show optimal performance window
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Best days: {analytics.performanceForecast.optimalDays.join(', ')}
              </p>
            </Card>
          </div>

          {/* Key Insights */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-5 w-5 text-teal-500" />
              <h3 className="font-semibold">Key Insights</h3>
            </div>
            <div className="space-y-3">
              {analytics.insights.map((insight, index) => {
                const bgColor = insight.severity === 'positive' 
                  ? 'bg-green-50 dark:bg-green-950/20' 
                  : insight.severity === 'info'
                  ? 'bg-blue-50 dark:bg-blue-950/20'
                  : 'bg-purple-50 dark:bg-purple-950/20';
                
                const borderColor = insight.severity === 'positive'
                  ? 'border-green-200 dark:border-green-800'
                  : insight.severity === 'info'
                  ? 'border-blue-200 dark:border-blue-800'
                  : 'border-purple-200 dark:border-purple-800';

                const iconColor = insight.severity === 'positive'
                  ? 'text-green-600'
                  : insight.severity === 'info'
                  ? 'text-blue-600'
                  : 'text-purple-600';

                const Icon = insight.severity === 'positive' ? Zap : insight.severity === 'info' ? Moon : Activity;

                return (
                  <div key={index} className={`flex items-start gap-3 p-3 ${bgColor} rounded-lg border ${borderColor}`}>
                    <Icon className={`h-5 w-5 ${iconColor} mt-0.5 flex-shrink-0`} />
                    <div>
                      <p className="font-medium text-sm">{insight.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="correlations" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Correlation Matrix</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Showing relationships between your key health metrics
            </p>
            <div className="text-center py-12">
              <LineChart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                Correlation heatmap visualization coming soon
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Performance Predictions</h3>
            <p className="text-sm text-muted-foreground mb-4">
              ML-powered forecasts based on your historical data
            </p>
            <div className="text-center py-12">
              <Target className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                Predictive analytics engine coming soon
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Trend Analysis</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Long-term patterns in your health and performance
            </p>
            <div className="text-center py-12">
              <TrendingUp className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                Trend analysis charts coming soon
              </p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
