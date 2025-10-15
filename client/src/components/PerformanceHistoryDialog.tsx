import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Minus, Activity, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface PerformanceHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseName: string;
  userId: string;
  targetReps?: number;
}

interface ExercisePerformance {
  id: string;
  userId: string;
  workoutPlanId: string;
  exerciseName: string;
  date: string;
  setNumber: number;
  repsCompleted: number;
  weightUsed: number;
  difficultyRating: number;
  notes: string | null;
}

interface ProgressionRecommendation {
  shouldProgress: boolean;
  reason: string;
  suggestedAction: string;
  currentPerformance: {
    avgReps: number;
    avgWeight: number;
    avgDifficulty: number;
  };
  recommendation?: {
    newReps?: number;
    newWeight?: number;
  };
}

export function PerformanceHistoryDialog({
  open,
  onOpenChange,
  exerciseName,
  userId,
  targetReps = 12
}: PerformanceHistoryDialogProps) {
  
  // Fetch performance history
  const { data: performanceHistory = [], isLoading: historyLoading } = useQuery<ExercisePerformance[]>({
    queryKey: [`/api/users/${userId}/exercise-performance/${exerciseName}`],
    enabled: !!userId && !!exerciseName && open,
  });

  // Fetch progression recommendation
  const { data: progression, isLoading: progressionLoading } = useQuery<ProgressionRecommendation>({
    queryKey: [`/api/users/${userId}/exercise-progression/${exerciseName}`, targetReps],
    enabled: !!userId && !!exerciseName && open,
  });

  // Group performance by date
  const performanceByDate = performanceHistory.reduce((acc, perf) => {
    if (!acc[perf.date]) {
      acc[perf.date] = [];
    }
    acc[perf.date].push(perf);
    return acc;
  }, {} as Record<string, ExercisePerformance[]>);

  const dates = Object.keys(performanceByDate).sort().reverse();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-performance-history">
        <DialogHeader>
          <DialogTitle data-testid="text-history-title">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              {exerciseName} - Performance History
            </div>
          </DialogTitle>
          <DialogDescription data-testid="text-history-description">
            Track your progress and see personalized recommendations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progression Recommendation */}
          {progressionLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : progression && (
            <Card className="p-4 border-2" data-testid="card-progression-recommendation">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${progression.shouldProgress ? 'bg-primary/10' : 'bg-muted'}`}>
                  {progression.shouldProgress ? (
                    <TrendingUp className="h-5 w-5 text-primary" />
                  ) : (
                    <Minus className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1" data-testid="text-recommendation-title">
                    {progression.shouldProgress ? "Ready to Progress!" : "Keep Going!"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2" data-testid="text-recommendation-reason">
                    {progression.reason}
                  </p>
                  <p className="text-sm font-medium mb-3" data-testid="text-recommendation-action">
                    {progression.suggestedAction}
                  </p>
                  
                  {/* Current Performance Stats */}
                  <div className="grid grid-cols-3 gap-3 mt-3">
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-xs text-muted-foreground">Avg Reps</p>
                      <p className="font-semibold" data-testid="text-avg-reps">{progression.currentPerformance.avgReps}</p>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-xs text-muted-foreground">Avg Weight</p>
                      <p className="font-semibold" data-testid="text-avg-weight">{progression.currentPerformance.avgWeight} lbs</p>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <p className="text-xs text-muted-foreground">Avg Difficulty</p>
                      <p className="font-semibold" data-testid="text-avg-difficulty">{progression.currentPerformance.avgDifficulty}/10</p>
                    </div>
                  </div>

                  {/* Recommendation */}
                  {progression.recommendation && (
                    <div className="mt-3 p-3 bg-primary/5 border border-primary/20 rounded-md">
                      <p className="text-sm font-medium text-primary" data-testid="text-next-workout">
                        Next Workout: Try {progression.recommendation.newReps} reps 
                        {progression.recommendation.newWeight && ` at ${progression.recommendation.newWeight} lbs`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Performance History */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Performance History
            </h3>
            
            {historyLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
              </div>
            ) : dates.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-history">
                No performance data yet. Start logging your workouts!
              </p>
            ) : (
              <div className="space-y-3">
                {dates.map(date => {
                  const sets = performanceByDate[date];
                  const avgDifficulty = sets.reduce((sum, s) => sum + s.difficultyRating, 0) / sets.length;
                  
                  return (
                    <Card key={date} className="p-4" data-testid={`card-history-${date}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium" data-testid={`text-date-${date}`}>
                            {new Date(date).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-sets-count-${date}`}>
                            {sets.length} set{sets.length > 1 ? 's' : ''}
                          </p>
                        </div>
                        <Badge variant="outline" data-testid={`badge-difficulty-${date}`}>
                          {avgDifficulty.toFixed(1)}/10 difficulty
                        </Badge>
                      </div>
                      
                      <div className="grid gap-2">
                        {sets.map(set => (
                          <div 
                            key={set.id} 
                            className="flex items-center gap-3 text-sm p-2 bg-muted/30 rounded"
                            data-testid={`set-${set.id}`}
                          >
                            <Badge variant="secondary" className="text-xs" data-testid={`badge-set-${set.setNumber}`}>
                              Set {set.setNumber}
                            </Badge>
                            <span data-testid={`text-reps-${set.id}`}>{set.repsCompleted} reps</span>
                            <span className="text-muted-foreground">×</span>
                            <span data-testid={`text-weight-${set.id}`}>{set.weightUsed} lbs</span>
                            {set.notes && (
                              <span className="ml-auto text-xs text-muted-foreground italic" data-testid={`text-notes-${set.id}`}>
                                {set.notes}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Close Button */}
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-close-history"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
