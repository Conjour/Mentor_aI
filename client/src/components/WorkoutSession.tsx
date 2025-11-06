import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Save, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type UserPreferences } from "@shared/schema";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  equipment?: string;
  muscleGroups?: string[];
}

interface WorkoutPlan {
  id: string;
  title: string | null;
  exercises: Exercise[];
  totalDuration?: number | null;
  difficulty?: string | null;
  focus?: string | null;
}

interface SetData {
  setNumber: number;
  reps: number | string;
  weight: number | string;
}

interface ExerciseSessionData {
  exerciseName: string;
  sets: SetData[];
}

interface WorkoutSession {
  id: string;
  workoutPlanId: string;
  status: string;
  date: string;
  performanceData: {
    exercises: ExerciseSessionData[];
  };
}

interface WorkoutSessionProps {
  workoutPlan: WorkoutPlan;
  date?: string;
  onClose: () => void;
}

export function WorkoutSession({ workoutPlan, date = new Date().toISOString().split('T')[0], onClose }: WorkoutSessionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessionData, setSessionData] = useState<Record<string, SetData[]>>({});
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Fetch user preferences for weight unit
  const { data: preferences } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const weightUnit = preferences?.weightUnit || 'lbs';

  // Query for active session
  const { data: activeSession } = useQuery<WorkoutSession | null>({
    queryKey: ['/api/users', user?.id, 'workout-sessions', 'active', date],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/workout-sessions/active?date=${date}`);
      if (!response.ok) throw new Error('Failed to fetch active session');
      return response.json();
    },
    enabled: !!user,
  });

  // Initialize session data from active session or create new template
  useEffect(() => {
    if (activeSession?.performanceData?.exercises) {
      const data: Record<string, SetData[]> = {};
      activeSession.performanceData.exercises.forEach((ex: ExerciseSessionData) => {
        data[ex.exerciseName] = ex.sets;
      });
      setSessionData(data);
      setActiveSessionId(activeSession.id);
    } else {
      // Initialize empty template
      const template: Record<string, SetData[]> = {};
      workoutPlan.exercises.forEach(exercise => {
        template[exercise.name] = Array.from({ length: exercise.sets }, (_, i) => ({
          setNumber: i + 1,
          reps: '',
          weight: ''
        }));
      });
      setSessionData(template);
    }
  }, [activeSession, workoutPlan.exercises]);

  const createSessionMutation = useMutation({
    mutationFn: async (performanceData: any) => {
      const response = await apiRequest("POST", `/api/users/${user?.id}/workout-sessions`, {
        workoutPlanId: workoutPlan.id,
        date,
        status: 'in_progress',
        performanceData
      });
      return response.json();
    },
    onSuccess: (data) => {
      setActiveSessionId(data.id);
      queryClient.invalidateQueries({
        queryKey: ['/api/users', user?.id, 'workout-sessions'],
      });
      toast({ title: "Workout session saved" });
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: async ({ sessionId, performanceData }: { sessionId: string; performanceData: any }) => {
      const response = await apiRequest("PATCH", `/api/users/${user?.id}/workout-sessions/${sessionId}`, {
        performanceData
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/users', user?.id, 'workout-sessions'],
      });
      toast({ title: "Progress saved" });
    },
  });

  const completeSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const performanceData = {
        exercises: Object.entries(sessionData).map(([exerciseName, sets]) => ({
          exerciseName,
          sets
        }))
      };

      // Complete session - backend handles saving performance data
      const response = await apiRequest("POST", `/api/users/${user?.id}/workout-sessions/${sessionId}/complete`, {
        performanceData
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/users', user?.id, 'workout-sessions'],
      });
      queryClient.invalidateQueries({
        queryKey: ['/api/users', user?.id, 'workout-performance'],
      });
      toast({ title: "Workout completed!", description: "Great job! 💪" });
      onClose();
    },
  });

  const handleSetChange = (exerciseName: string, setIndex: number, field: 'reps' | 'weight', value: string) => {
    setSessionData(prev => ({
      ...prev,
      [exerciseName]: prev[exerciseName].map((set, i) =>
        i === setIndex ? { ...set, [field]: value } : set
      )
    }));
  };

  const handleSave = () => {
    const performanceData = {
      exercises: Object.entries(sessionData).map(([exerciseName, sets]) => ({
        exerciseName,
        sets
      }))
    };

    if (activeSessionId) {
      updateSessionMutation.mutate({ sessionId: activeSessionId, performanceData });
    } else {
      createSessionMutation.mutate(performanceData);
    }
  };

  const handleComplete = () => {
    if (!activeSessionId) {
      toast({ title: "Please save your progress first", variant: "destructive" });
      return;
    }
    completeSessionMutation.mutate(activeSessionId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" data-testid="workout-session-dialog">
      <div className="bg-card border rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold" data-testid="text-workout-title">{workoutPlan.title || "Workout"}</h2>
            <p className="text-sm text-muted-foreground">
              {workoutPlan.difficulty || "Unknown"} • {workoutPlan.focus || "General"}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-session">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {workoutPlan.exercises.map((exercise, exerciseIndex) => (
            <Card key={exerciseIndex} data-testid={`card-exercise-${exerciseIndex}`}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span data-testid={`text-exercise-name-${exerciseIndex}`}>{exercise.name}</span>
                  <Badge variant="outline" data-testid={`badge-sets-reps-${exerciseIndex}`}>
                    {exercise.sets} × {exercise.reps}
                  </Badge>
                </CardTitle>
                {exercise.equipment && (
                  <p className="text-sm text-muted-foreground">Equipment: {exercise.equipment}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sessionData[exercise.name]?.map((set, setIndex) => (
                    <div key={setIndex} className="grid grid-cols-3 gap-4 items-center" data-testid={`row-set-${exerciseIndex}-${setIndex}`}>
                      <Label className="font-medium">Set {set.setNumber}</Label>
                      <div>
                        <Label className="text-xs text-muted-foreground">Reps</Label>
                        <Input
                          type="number"
                          placeholder="12"
                          value={set.reps}
                          onChange={(e) => handleSetChange(exercise.name, setIndex, 'reps', e.target.value)}
                          data-testid={`input-reps-${exerciseIndex}-${setIndex}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Weight ({weightUnit})</Label>
                        <Input
                          type="number"
                          placeholder="25"
                          value={set.weight}
                          onChange={(e) => handleSetChange(exercise.name, setIndex, 'weight', e.target.value)}
                          data-testid={`input-weight-${exerciseIndex}-${setIndex}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 p-6 border-t">
          <Button
            variant="outline"
            onClick={handleSave}
            disabled={createSessionMutation.isPending || updateSessionMutation.isPending}
            data-testid="button-save-progress"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Progress
          </Button>
          <Button
            onClick={handleComplete}
            disabled={completeSessionMutation.isPending}
            data-testid="button-complete-workout"
          >
            <Check className="h-4 w-4 mr-2" />
            Complete Workout
          </Button>
        </div>
      </div>
    </div>
  );
}
