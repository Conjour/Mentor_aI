import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { useLocation, useSearch } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, CheckCircle2, Circle, Play } from "lucide-react";
import { PerformanceLogDialog } from "@/components/PerformanceLogDialog";
import { VoiceCoach } from "@/components/VoiceCoach";

interface Exercise {
  name: string;
  description?: string;
  sets: number;
  reps: string;
  muscleGroups?: string[];
  restTime?: string;
  equipment?: string;
}

interface WorkoutPlan {
  id: string;
  title: string;
  exercises: Exercise[];
  totalDuration?: number;
  difficulty?: string;
  focus?: string;
}

export default function WorkoutTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const workoutPlanId = searchParams.get("workoutPlanId");
  const eventDate = searchParams.get("date") || new Date().toISOString().split('T')[0];
  const dayIndexParam = searchParams.get("dayIndex");
  const dayIndex = dayIndexParam !== null ? parseInt(dayIndexParam, 10) : null;

  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());

  const { data: workoutPlan, isLoading: planLoading } = useQuery<WorkoutPlan>({
    queryKey: ['/api/users', user?.id, 'workout-plans', workoutPlanId, 'day', dayIndex],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/workout-plans/${workoutPlanId}`);
      if (!response.ok) throw new Error('Failed to fetch workout plan');
      const plan = await response.json();
      
      // Handle AI-generated workout plans with weeklyPlan structure
      if (Array.isArray(plan.exercises) && plan.exercises.length > 0) {
        const firstItem = plan.exercises[0];
        // Check if exercises is actually a weeklyPlan (has dayName, day, focus, exercises)
        if (firstItem && typeof firstItem === 'object' && 'dayName' in firstItem && 'exercises' in firstItem) {
          // This is a weeklyPlan - extract the specific day's exercises
          const workoutDay = dayIndex !== null && plan.exercises[dayIndex] 
            ? plan.exercises[dayIndex] 
            : plan.exercises[0]; // fallback to first day if index not available
          
          return {
            ...plan,
            title: workoutDay.dayName || plan.title,
            focus: workoutDay.focus || plan.focus,
            totalDuration: workoutDay.duration || plan.totalDuration,
            exercises: workoutDay.exercises || [] // Extract the actual exercises array
          };
        }
      }
      
      return plan;
    },
    enabled: !!user && !!workoutPlanId,
  });

  const { data: performanceData = [] } = useQuery({
    queryKey: ['/api/users', user?.id, 'workout-performance', { workoutPlanId, date: eventDate }],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/workout-performance?workoutPlanId=${workoutPlanId}&date=${eventDate}`);
      if (!response.ok) throw new Error('Failed to fetch performance');
      return response.json();
    },
    enabled: !!user && !!workoutPlanId,
  });

  const logPerformanceMutation = useMutation({
    mutationFn: async (data: any) => {
      const performances = [];
      for (const set of data.sets) {
        const performance = {
          workoutPlanId: data.workoutPlanId,
          exerciseName: data.exerciseName,
          date: data.date,
          setNumber: set.setNumber,
          repsCompleted: set.reps,
          weightUsed: set.weight,
          difficultyRating: data.difficultyRating,
          notes: data.notes,
        };
        const response = await apiRequest("POST", `/api/users/${user?.id}/exercise-performance`, performance);
        performances.push(await response.json());
      }
      return performances;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['/api/users', user?.id, 'workout-performance'],
      });
      setCompletedExercises(prev => new Set(prev).add(variables.exerciseName));
      toast({ title: "Performance logged successfully" });
    },
    onError: () => {
      toast({ title: "Failed to log performance", variant: "destructive" });
    },
  });

  const handleExerciseClick = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setLogDialogOpen(true);
  };

  const handleLogPerformance = (performanceData: any) => {
    logPerformanceMutation.mutate(performanceData);
  };

  if (!workoutPlanId) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">No workout plan specified</p>
            <div className="flex justify-center mt-4">
              <Button onClick={() => navigate("/calendar")} data-testid="button-back-to-calendar">
                Back to Calendar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (planLoading) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading workout...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!workoutPlan) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Workout plan not found</p>
            <div className="flex justify-center mt-4">
              <Button onClick={() => navigate("/calendar")} data-testid="button-back-to-calendar">
                Back to Calendar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const exercises = workoutPlan.exercises as Exercise[];
  const totalExercises = exercises.length;
  const completedCount = completedExercises.size;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/calendar")}
          data-testid="button-back"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold" data-testid="text-workout-title">{workoutPlan.title}</h1>
          <p className="text-muted-foreground" data-testid="text-workout-date">
            {new Date(eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Badge variant="secondary" data-testid="badge-progress">
          {completedCount} / {totalExercises} completed
        </Badge>
      </div>

      {workoutPlan.difficulty && (
        <div className="flex gap-2 mb-6">
          <Badge variant="outline" data-testid="badge-difficulty">{workoutPlan.difficulty}</Badge>
          {workoutPlan.focus && <Badge variant="outline" data-testid="badge-focus">{workoutPlan.focus}</Badge>}
          {workoutPlan.totalDuration && (
            <Badge variant="outline" data-testid="badge-duration">
              {workoutPlan.totalDuration} min
            </Badge>
          )}
        </div>
      )}

      {/* Voice Coach */}
      <VoiceCoach exercises={exercises} className="mb-6" />

      <div className="space-y-3">
        {exercises.map((exercise, index) => {
          const isCompleted = completedExercises.has(exercise.name);
          const hasPerformanceData = performanceData.some((p: any) => p.exerciseName === exercise.name);

          return (
            <Card
              key={index}
              className={`hover-elevate active-elevate-2 transition-all cursor-pointer ${
                isCompleted ? 'border-primary' : ''
              }`}
              onClick={() => handleExerciseClick(exercise)}
              data-testid={`card-exercise-${index}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {isCompleted ? (
                      <CheckCircle2 className="h-6 w-6 text-primary" data-testid={`icon-completed-${index}`} />
                    ) : hasPerformanceData ? (
                      <CheckCircle2 className="h-6 w-6 text-muted-foreground" data-testid={`icon-partial-${index}`} />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground" data-testid={`icon-incomplete-${index}`} />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1" data-testid={`text-exercise-name-${index}`}>
                      {exercise.name}
                    </h3>
                    {exercise.description && (
                      <p className="text-sm text-muted-foreground mb-2" data-testid={`text-exercise-description-${index}`}>
                        {exercise.description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" data-testid={`badge-sets-${index}`}>
                        {exercise.sets} sets × {exercise.reps} reps
                      </Badge>
                      {exercise.restTime && (
                        <Badge variant="outline" data-testid={`badge-rest-${index}`}>
                          Rest: {exercise.restTime}
                        </Badge>
                      )}
                      {exercise.muscleGroups && exercise.muscleGroups.length > 0 && (
                        <Badge variant="outline" data-testid={`badge-muscles-${index}`}>
                          {exercise.muscleGroups.join(', ')}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    variant={isCompleted ? "outline" : "default"}
                    size="sm"
                    data-testid={`button-log-exercise-${index}`}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isCompleted ? "Update" : "Log"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedExercise && (
        <PerformanceLogDialog
          open={logDialogOpen}
          onOpenChange={setLogDialogOpen}
          exerciseName={selectedExercise.name}
          workoutPlanId={workoutPlanId}
          targetSets={selectedExercise.sets}
          targetReps={parseInt(selectedExercise.reps) || 10}
          onLog={handleLogPerformance}
        />
      )}
    </div>
  );
}
