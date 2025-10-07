import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Footprints, Plus, Minus, Target } from "lucide-react";
import type { StepsLog } from "@shared/schema";

export default function Steps() {
  const { user } = useAuth();
  const { toast } = useToast();
  const today = new Date().toISOString().split('T')[0];
  const [stepInput, setStepInput] = useState("");

  const { data: stepsLog, isLoading } = useQuery<StepsLog>({
    queryKey: [`/api/users/${user?.id}/steps-logs?date=${today}`],
    enabled: !!user,
  });

  const updateStepsMutation = useMutation({
    mutationFn: async (steps: number) => {
      return apiRequest('POST', `/api/users/${user?.id}/steps-logs`, {
        steps,
        date: today,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/steps-logs`] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'steps-logs'] });
      toast({
        title: "Steps Updated",
        description: "Your step count has been updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update steps. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentSteps = stepsLog?.steps || 0;
  const goalSteps = 10000;
  const percentComplete = Math.min((currentSteps / goalSteps) * 100, 100);

  const handleAddSteps = (amount: number) => {
    const newTotal = currentSteps + amount;
    updateStepsMutation.mutate(newTotal);
  };

  const handleSetSteps = () => {
    const steps = parseInt(stepInput);
    if (!isNaN(steps) && steps >= 0) {
      updateStepsMutation.mutate(steps);
      setStepInput("");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Step Counter</h1>
          <p className="text-muted-foreground">Loading your steps...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2" data-testid="heading-steps">
          <Footprints className="w-8 h-8 text-primary" />
          Step Counter
        </h1>
        <p className="text-muted-foreground">Track your daily walking progress</p>
      </div>

      <div className="grid gap-6">
        {/* Current Steps Card */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Steps</CardTitle>
            <CardDescription>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <div className="text-6xl font-bold text-primary mb-2" data-testid="text-steps-count">
                {currentSteps.toLocaleString()}
              </div>
              <div className="text-muted-foreground">steps</div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Progress to Goal</span>
                <span className="text-sm font-medium flex items-center gap-1">
                  <Target className="w-4 h-4" />
                  {goalSteps.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-4 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${percentComplete}%` }}
                  data-testid="progress-steps"
                />
              </div>
              <div className="text-center mt-2 text-sm text-muted-foreground">
                {percentComplete.toFixed(0)}% complete
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Quick Add</label>
                <div className="grid grid-cols-4 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleAddSteps(100)}
                    disabled={updateStepsMutation.isPending}
                    data-testid="button-add-100"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    100
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSteps(500)}
                    disabled={updateStepsMutation.isPending}
                    data-testid="button-add-500"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    500
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSteps(1000)}
                    disabled={updateStepsMutation.isPending}
                    data-testid="button-add-1000"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    1K
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleAddSteps(5000)}
                    disabled={updateStepsMutation.isPending}
                    data-testid="button-add-5000"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    5K
                  </Button>
                </div>
              </div>

              {/* Manual Entry */}
              <div>
                <label className="text-sm font-medium mb-2 block">Set Step Count</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Enter steps..."
                    value={stepInput}
                    onChange={(e) => setStepInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSetSteps()}
                    data-testid="input-steps"
                  />
                  <Button
                    onClick={handleSetSteps}
                    disabled={updateStepsMutation.isPending || !stepInput}
                    data-testid="button-set-steps"
                  >
                    Set
                  </Button>
                </div>
              </div>

              {/* Reset to 0 */}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => updateStepsMutation.mutate(0)}
                disabled={updateStepsMutation.isPending || currentSteps === 0}
                data-testid="button-reset-steps"
              >
                <Minus className="w-4 h-4 mr-2" />
                Reset to 0
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Daily Goal Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Daily Goal: {goalSteps.toLocaleString()} Steps
            </CardTitle>
            <CardDescription>Recommended for healthy living</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                <p className="text-muted-foreground">
                  Walking 10,000 steps per day is recommended for maintaining cardiovascular health
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                <p className="text-muted-foreground">
                  Regular walking helps with weight management and improves overall fitness
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                <p className="text-muted-foreground">
                  Every step counts! Even small increases in daily activity make a difference
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
