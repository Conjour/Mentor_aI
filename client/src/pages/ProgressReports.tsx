import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Calendar, TrendingUp, TrendingDown, Minus, Sparkles, Award, Target, Lightbulb, Heart, Activity, Flame, Brain, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { format, startOfWeek, endOfWeek, subWeeks, startOfMonth, endOfMonth } from "date-fns";

type SummaryType = 'weekly_progress' | 'health_insights' | 'monthly_review';

interface WeeklySummary {
  id: string;
  userId: string;
  weekStart: string;
  weekEnd: string;
  summaryType: SummaryType;
  content: string;
  insights: {
    workoutTrend: 'improving' | 'stable' | 'declining';
    recoveryTrend: 'good' | 'fair' | 'needs_attention';
    nutritionTrend: 'on_track' | 'needs_adjustment';
    keyTakeaway: string;
  };
  workoutsCompleted: number;
  totalCaloriesBurned: number;
  averageRecoveryScore: number | null;
  averageHRV: number | null;
  averageRestingHR: number | null;
  mealLogsCount: number;
  averageDailyCalories: number | null;
  achievements: string[];
  areasForImprovement: string[];
  recommendations: string[];
  createdAt: string;
}

export default function ProgressReports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedSummary, setSelectedSummary] = useState<WeeklySummary | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedSummary, setExpandedSummary] = useState<string | null>(null);

  // Fetch summaries
  const { data: summaries, isLoading } = useQuery<WeeklySummary[]>({
    queryKey: ['/api/summaries'],
    enabled: !!user
  });

  // Generate summary mutation
  const generateMutation = useMutation({
    mutationFn: async (params: { weekStart: string; weekEnd: string; summaryType: SummaryType }) => {
      const response = await apiRequest('POST', '/api/summaries/generate', params);
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/summaries'] });
      setSelectedSummary(data.summary);
      toast({
        title: "Summary Generated",
        description: "Your AI-powered progress report is ready!",
      });
      setIsGenerating(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error.message || "Failed to generate summary",
      });
      setIsGenerating(false);
    }
  });

  const handleGenerateWeeklySummary = () => {
    setIsGenerating(true);
    // Get last week's reference point (7 days ago)
    const reference = subWeeks(new Date(), 1);
    
    generateMutation.mutate({
      weekStart: format(startOfWeek(reference, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      weekEnd: format(endOfWeek(reference, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      summaryType: 'weekly_progress'
    });
  };

  const handleGenerateMonthlySummary = () => {
    setIsGenerating(true);
    // Get the current date and go back one month to analyze last month's completed data
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    generateMutation.mutate({
      weekStart: format(startOfMonth(lastMonth), 'yyyy-MM-dd'),
      weekEnd: format(endOfMonth(lastMonth), 'yyyy-MM-dd'),
      summaryType: 'monthly_review'
    });
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving' || trend === 'good' || trend === 'on_track') {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (trend === 'declining' || trend === 'needs_attention' || trend === 'needs_adjustment') {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <Minus className="h-4 w-4 text-yellow-500" />;
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'improving' || trend === 'good' || trend === 'on_track') {
      return 'text-green-500';
    } else if (trend === 'declining' || trend === 'needs_attention' || trend === 'needs_adjustment') {
      return 'text-red-500';
    }
    return 'text-yellow-500';
  };

  const getSummaryTypeLabel = (type: SummaryType) => {
    const labels = {
      'weekly_progress': 'Weekly Progress',
      'health_insights': 'Health Insights',
      'monthly_review': 'Monthly Review'
    };
    return labels[type];
  };

  const toggleExpanded = (summaryId: string) => {
    setExpandedSummary(expandedSummary === summaryId ? null : summaryId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Activity className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your progress reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-progress-reports">
            <Sparkles className="h-8 w-8 text-primary" />
            AI Progress Reports
          </h1>
          <p className="text-muted-foreground mt-2">
            Get AI-powered insights into your wellness journey
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={handleGenerateWeeklySummary}
            disabled={isGenerating || generateMutation.isPending}
            data-testid="button-generate-weekly"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Generate Weekly Report
          </Button>
          <Button
            variant="outline"
            onClick={handleGenerateMonthlySummary}
            disabled={isGenerating || generateMutation.isPending}
            data-testid="button-generate-monthly"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Generate Monthly Report
          </Button>
        </div>
      </div>

      {/* Generating State */}
      {isGenerating && (
        <Card className="border-primary" data-testid="card-generating">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Sparkles className="h-6 w-6 text-primary animate-pulse" />
              <div>
                <h3 className="font-semibold">Generating Your Progress Report</h3>
                <p className="text-sm text-muted-foreground">
                  AI is analyzing your workout, nutrition, and recovery data...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Summaries State */}
      {summaries && summaries.length === 0 && !isGenerating && (
        <Card data-testid="card-empty-state">
          <CardContent className="p-12 text-center">
            <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Progress Reports Yet</h3>
            <p className="text-muted-foreground mb-6">
              Generate your first AI-powered progress report to get personalized insights
            </p>
            <Button onClick={handleGenerateWeeklySummary} data-testid="button-generate-first">
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Your First Report
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Summaries List */}
      {summaries && summaries.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold" data-testid="heading-your-reports">Your Reports</h2>
          
          {summaries.map((summary) => {
            const isExpanded = expandedSummary === summary.id;
            
            return (
              <Card key={summary.id} className="overflow-hidden" data-testid={`card-summary-${summary.id}`}>
                <CardHeader className="cursor-pointer" onClick={() => toggleExpanded(summary.id)}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg" data-testid={`text-summary-title-${summary.id}`}>
                          {getSummaryTypeLabel(summary.summaryType)}
                        </CardTitle>
                        <Badge variant="outline" data-testid={`badge-summary-type-${summary.id}`}>
                          {format(new Date(summary.weekStart), 'MMM d')} - {format(new Date(summary.weekEnd), 'MMM d, yyyy')}
                        </Badge>
                      </div>
                      <CardDescription data-testid={`text-key-takeaway-${summary.id}`}>
                        {summary.insights.keyTakeaway}
                      </CardDescription>
                    </div>
                    <Button variant="ghost" size="icon" data-testid={`button-toggle-${summary.id}`}>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Workouts</p>
                        <p className="font-semibold" data-testid={`text-workouts-${summary.id}`}>{summary.workoutsCompleted}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-orange-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Calories Burned</p>
                        <p className="font-semibold" data-testid={`text-calories-${summary.id}`}>{summary.totalCaloriesBurned}</p>
                      </div>
                    </div>
                    {summary.averageRecoveryScore && (
                      <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4 text-pink-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Avg Recovery</p>
                          <p className="font-semibold" data-testid={`text-recovery-${summary.id}`}>{summary.averageRecoveryScore.toFixed(0)}%</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-purple-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Meals Logged</p>
                        <p className="font-semibold" data-testid={`text-meals-${summary.id}`}>{summary.mealLogsCount}</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-6">
                    <Separator />

                    {/* AI Summary */}
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        AI Summary
                      </h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line" data-testid={`text-summary-content-${summary.id}`}>
                        {summary.content}
                      </p>
                    </div>

                    {/* Trends */}
                    <div>
                      <h3 className="font-semibold mb-3">Trends</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Workout</span>
                              {getTrendIcon(summary.insights.workoutTrend)}
                            </div>
                            <p className={`font-semibold capitalize mt-1 ${getTrendColor(summary.insights.workoutTrend)}`} data-testid={`text-workout-trend-${summary.id}`}>
                              {summary.insights.workoutTrend}
                            </p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Recovery</span>
                              {getTrendIcon(summary.insights.recoveryTrend)}
                            </div>
                            <p className={`font-semibold capitalize mt-1 ${getTrendColor(summary.insights.recoveryTrend)}`} data-testid={`text-recovery-trend-${summary.id}`}>
                              {summary.insights.recoveryTrend.replace('_', ' ')}
                            </p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Nutrition</span>
                              {getTrendIcon(summary.insights.nutritionTrend)}
                            </div>
                            <p className={`font-semibold capitalize mt-1 ${getTrendColor(summary.insights.nutritionTrend)}`} data-testid={`text-nutrition-trend-${summary.id}`}>
                              {summary.insights.nutritionTrend.replace('_', ' ')}
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>

                    {/* Achievements */}
                    {summary.achievements && summary.achievements.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Award className="h-4 w-4 text-yellow-500" />
                          Achievements
                        </h3>
                        <ul className="space-y-2">
                          {summary.achievements.map((achievement, idx) => (
                            <li key={idx} className="flex items-start gap-2" data-testid={`text-achievement-${summary.id}-${idx}`}>
                              <Award className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Areas for Improvement */}
                    {summary.areasForImprovement && summary.areasForImprovement.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Target className="h-4 w-4 text-blue-500" />
                          Areas for Improvement
                        </h3>
                        <ul className="space-y-2">
                          {summary.areasForImprovement.map((area, idx) => (
                            <li key={idx} className="flex items-start gap-2" data-testid={`text-improvement-${summary.id}-${idx}`}>
                              <Target className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{area}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommendations */}
                    {summary.recommendations && summary.recommendations.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-amber-500" />
                          Recommendations
                        </h3>
                        <ul className="space-y-2">
                          {summary.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-2" data-testid={`text-recommendation-${summary.id}-${idx}`}>
                              <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
