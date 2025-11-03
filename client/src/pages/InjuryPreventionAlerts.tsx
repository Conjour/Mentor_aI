import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert, AlertTriangle, AlertOctagon, CheckCircle, TrendingUp, Heart, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function InjuryPreventionAlerts() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/ai/injury-risk-assessment"],
  });

  const getRiskColor = (level: string) => {
    switch (level) {
      case "critical": return "text-red-600 dark:text-red-400";
      case "high": return "text-orange-600 dark:text-orange-400";
      case "moderate": return "text-yellow-600 dark:text-yellow-400";
      default: return "text-green-600 dark:text-green-400";
    }
  };

  const getRiskBadgeVariant = (level: string) => {
    switch (level) {
      case "critical": return "destructive";
      case "high": return "destructive";
      case "moderate": return "outline";
      default: return "default";
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical": return AlertOctagon;
      case "danger": return AlertTriangle;
      default: return ShieldAlert;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const { riskLevel, alerts, metrics } = data || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-teal-500" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold break-words" data-testid="heading-injury-prevention">
              Injury Prevention Alerts
            </h1>
          </div>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base" data-testid="text-subtitle">
            AI-powered injury risk monitoring based on training load and recovery
          </p>
        </div>
      </div>

      {/* Risk Level Overview */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Current Risk Assessment</h3>
          <Badge variant={getRiskBadgeVariant(riskLevel)} data-testid="badge-risk-level">
            {riskLevel?.toUpperCase() || 'UNKNOWN'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {metrics?.avgRecovery && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="h-4 w-4 text-teal-500" />
                <span className="text-xs text-muted-foreground">Avg Recovery</span>
              </div>
              <div className="text-2xl font-bold">{metrics.avgRecovery}%</div>
            </div>
          )}

          {metrics?.avgHRV && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-blue-500" />
                <span className="text-xs text-muted-foreground">Avg HRV</span>
              </div>
              <div className="text-2xl font-bold">{metrics.avgHRV} ms</div>
            </div>
          )}

          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              <span className="text-xs text-muted-foreground">Recent Workouts</span>
            </div>
            <div className="text-2xl font-bold">{metrics?.recentWorkoutCount || 0}</div>
          </div>

          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="h-4 w-4 text-orange-500" />
              <span className="text-xs text-muted-foreground">Consecutive Days</span>
            </div>
            <div className="text-2xl font-bold">{metrics?.consecutiveTrainingDays || 0}</div>
          </div>
        </div>

        {metrics?.trainingLoad && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Training Load Metrics</h4>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-muted-foreground mb-1">ATL (Acute)</div>
                <div className="text-lg font-semibold">{metrics.trainingLoad.atl}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">CTL (Chronic)</div>
                <div className="text-lg font-semibold">{metrics.trainingLoad.ctl}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">TSB (Balance)</div>
                <div className={`text-lg font-semibold ${parseFloat(metrics.trainingLoad.tsb) < -10 ? 'text-red-600 dark:text-red-400' : ''}`}>
                  {metrics.trainingLoad.tsb}
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Alerts */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Active Alerts & Recommendations</h3>
        
        {alerts && alerts.length > 0 ? (
          alerts.map((alert: any, index: number) => {
            const AlertIcon = getAlertIcon(alert.type);
            return (
              <Alert key={index} variant={alert.type === "critical" || alert.type === "danger" ? "destructive" : "default"}>
                <AlertIcon className="h-4 w-4" />
                <AlertTitle className="font-semibold" data-testid={`alert-title-${index}`}>
                  {alert.title}
                </AlertTitle>
                <AlertDescription className="space-y-2" data-testid={`alert-description-${index}`}>
                  <p>{alert.message}</p>
                  <div className="pt-2 border-t border-border/50">
                    <span className="font-medium text-sm">Recommendation:</span>
                    <p className="text-sm mt-1">{alert.recommendation}</p>
                  </div>
                </AlertDescription>
              </Alert>
            );
          })
        ) : (
          <Card className="p-8 text-center">
            <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-3" />
            <h4 className="font-semibold mb-2">All Systems Green</h4>
            <p className="text-sm text-muted-foreground">
              No injury risks detected. Your training load and recovery are well balanced.
            </p>
          </Card>
        )}
      </div>

      {/* Educational Info */}
      <Card className="p-6 bg-muted/20">
        <h4 className="font-semibold mb-3">How Injury Risk is Calculated</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>Training Stress Balance (TSB):</strong> Measures your current fatigue level. Negative values indicate fatigue accumulation.
          </p>
          <p>
            <strong>Acute:Chronic Workload Ratio:</strong> Compares recent training (7 days) to long-term training (28 days). Ratios above 1.3 suggest rapid increases.
          </p>
          <p>
            <strong>Recovery Monitoring:</strong> Integrates WHOOP recovery scores to assess if your body is adapting to training stress.
          </p>
          <p>
            <strong>Training Frequency:</strong> Monitors consecutive training days to ensure adequate rest and recovery time.
          </p>
        </div>
      </Card>
    </div>
  );
}
