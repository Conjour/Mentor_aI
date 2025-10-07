import { StatCard } from "@/components/StatCard";
import { ChallengeCard } from "@/components/ChallengeCard";
import { MoodEnergyCheckIn } from "@/components/MoodEnergyCheckIn";
import { Flame, Droplets, Zap, TrendingUp, Snowflake, Apple, Award, Footprints, Shield, Eye, EyeOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import type { UserStats, Challenge, Task, WaterLog, StepsLog, FoodLog, HealthMetrics } from "@shared/schema";

// Helper function to get color based on percentage
function getProgressColor(percentage: number): string {
  if (percentage < 30) return "bg-red-500";
  if (percentage <= 70) return "bg-yellow-500";
  return "bg-green-500";
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isWaterDialogOpen, setIsWaterDialogOpen] = useState(false);
  const [waterAmount, setWaterAmount] = useState(250);
  const [isStreakFreezeDialogOpen, setIsStreakFreezeDialogOpen] = useState(false);
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/users', user?.id, 'stats'],
    enabled: !!user?.id,
  });

  const { data: healthMetrics } = useQuery<HealthMetrics | null>({
    queryKey: ['/api/users', user?.id, 'health-metrics'],
    enabled: !!user?.id,
  });

  const { data: waterLog } = useQuery<WaterLog | null>({
    queryKey: ['/api/users', user?.id, 'water-logs'],
    enabled: !!user?.id,
  });

  const { data: stepsLog } = useQuery<StepsLog | null>({
    queryKey: ['/api/users', user?.id, 'steps-logs'],
    enabled: !!user?.id,
  });

  const { data: foodLogs = [] } = useQuery<FoodLog[]>({
    queryKey: ['/api/users', user?.id, 'food-logs'],
    enabled: !!user?.id,
  });

  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ['/api/users', user?.id, 'challenges'],
    enabled: !!user?.id,
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ['/api/users', user?.id, 'tasks'],
    enabled: !!user?.id,
  });

  const logWaterMutation = useMutation({
    mutationFn: async (cups: number) => {
      return apiRequest('POST', `/api/users/${user?.id}/water-logs`, { 
        date: today, 
        cups 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'water-logs'] });
      toast({
        title: "Success",
        description: `Logged ${waterAmount} mL of water`,
      });
      setIsWaterDialogOpen(false);
      setWaterAmount(250);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log water",
        variant: "destructive",
      });
    },
  });

  const useStreakFreezeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', `/api/users/${user?.id}/streak-freeze/use`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
      toast({
        title: "Streak Protected!",
        description: "Your streak has been saved with a freeze token 🛡️",
      });
      setIsStreakFreezeDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to use streak freeze token",
        variant: "destructive",
      });
    },
  });

  const totalWaterToday = waterLog?.cups || 0;
  const waterGoal = 2000;
  
  const totalStepsToday = stepsLog?.steps || 0;
  const stepsGoal = 10000;
  const stepsPercentage = Math.round((totalStepsToday / stepsGoal) * 100);
  
  const totalCaloriesToday = foodLogs.reduce((sum, log) => sum + (log.calories || 0), 0);
  const calorieGoal = healthMetrics?.dailyCalorieGoal || 2000;
  const caloriePercentage = Math.round((totalCaloriesToday / calorieGoal) * 100);

  const todayChallenges = challenges.filter(c => c.date === today);
  const todayTasks = tasks.filter(t => t.date === today);
  
  const completedChallenges = todayChallenges.filter(c => c.completed).length;
  const challengeProgress = todayChallenges.length > 0 
    ? Math.round((completedChallenges / todayChallenges.length) * 100) 
    : 0;

  const completedTasks = todayTasks.filter(t => t.completed).length;
  const taskProgress = todayTasks.length > 0 
    ? Math.round((completedTasks / todayTasks.length) * 100) 
    : 0;

  const activeChallenges = todayChallenges.filter(c => !c.completed);
  const currentChallenge = activeChallenges[0];

  const handleLogWater = () => {
    logWaterMutation.mutate(waterAmount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Welcome Back, {user?.username}</h1>
          <p className="text-muted-foreground mt-1">Here's your wellness journey today</p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsPrivacyMode(!isPrivacyMode)}
          data-testid="button-privacy-toggle"
          title={isPrivacyMode ? "Show stats" : "Hide stats"}
        >
          {isPrivacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Calories Today"
          value={isPrivacyMode ? "•••" : totalCaloriesToday.toLocaleString()}
          subtitle={isPrivacyMode ? "Hidden" : `Goal: ${calorieGoal.toLocaleString()}`}
          icon={Flame}
          trend={!isPrivacyMode && caloriePercentage > 0 ? { value: caloriePercentage, isPositive: caloriePercentage <= 100 } : undefined}
        />
        <StatCard
          title="Steps Today"
          value={isPrivacyMode ? "•••" : totalStepsToday.toLocaleString()}
          subtitle={isPrivacyMode ? "Hidden" : `Goal: ${stepsGoal.toLocaleString()}`}
          icon={Footprints}
          trend={!isPrivacyMode && stepsPercentage > 0 ? { value: stepsPercentage, isPositive: true } : undefined}
        />
        <StatCard
          title="Water Intake"
          value={isPrivacyMode ? "•••" : `${totalWaterToday}/${waterGoal}`}
          subtitle={isPrivacyMode ? "Hidden" : "mL"}
          icon={Droplets}
        />
        <StatCard
          title="Current Streak"
          value={isPrivacyMode ? "•••" : (stats?.currentStreak?.toString() || '0')}
          subtitle={isPrivacyMode ? "Hidden" : "days"}
          icon={Zap}
        />
        <StatCard
          title="WellPath Currency"
          value={isPrivacyMode ? "•••" : (stats?.currency?.toString() || '0')}
          subtitle={isPrivacyMode ? "Hidden" : "points"}
          icon={Award}
        />
        <StatCard
          title="Streak Freeze Tokens"
          value={isPrivacyMode ? "•••" : (stats?.streakFreezeTokens?.toString() || '0')}
          subtitle={isPrivacyMode ? "Hidden" : "available"}
          icon={Shield}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Today's Challenge</h2>
          {currentChallenge ? (
            <ChallengeCard
              title={currentChallenge.title}
              description={currentChallenge.description}
              category={currentChallenge.category || 'Wellness'}
              icon={Snowflake}
              difficulty={(currentChallenge.difficulty as 'easy' | 'medium' | 'hard') || 'medium'}
            />
          ) : (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No active challenges today. Check back tomorrow!
              </p>
            </Card>
          )}
        </div>

        <MoodEnergyCheckIn />

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Daily Goals</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Nutrition</span>
                <span className="text-sm font-mono font-medium">{caloriePercentage}%</span>
              </div>
              <Progress 
                value={Math.min(caloriePercentage, 100)} 
                indicatorClassName={getProgressColor(caloriePercentage)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Water</span>
                <span className="text-sm font-mono font-medium">
                  {Math.round((totalWaterToday / waterGoal) * 100)}%
                </span>
              </div>
              <Progress 
                value={Math.min((totalWaterToday / waterGoal) * 100, 100)} 
                indicatorClassName={getProgressColor(Math.round((totalWaterToday / waterGoal) * 100))}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tasks</span>
                <span className="text-sm font-mono font-medium">{taskProgress}%</span>
              </div>
              <Progress 
                value={taskProgress} 
                indicatorClassName={getProgressColor(taskProgress)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Challenges</span>
                <span className="text-sm font-mono font-medium">{challengeProgress}%</span>
              </div>
              <Progress 
                value={challengeProgress} 
                indicatorClassName={getProgressColor(challengeProgress)}
              />
            </div>
          </div>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2" 
            data-testid="button-log-meal"
            onClick={() => setLocation('/track')}
          >
            <Apple className="h-5 w-5" />
            <span>Log Meal</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2" 
            data-testid="button-log-water"
            onClick={() => setIsWaterDialogOpen(true)}
          >
            <Droplets className="h-5 w-5" />
            <span>Log Water</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2" 
            data-testid="button-complete-challenge"
            onClick={() => setLocation('/challenges')}
          >
            <Zap className="h-5 w-5" />
            <span>Complete Challenge</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2" 
            data-testid="button-view-nutrition"
            onClick={() => setLocation('/nutrition')}
          >
            <TrendingUp className="h-5 w-5" />
            <span>View Nutrition</span>
          </Button>
          {(stats?.streakFreezeTokens || 0) > 0 && (stats?.currentStreak || 0) > 0 && (
            <Button 
              variant="outline" 
              className="h-auto py-4 flex-col gap-2" 
              data-testid="button-use-streak-freeze"
              onClick={() => setIsStreakFreezeDialogOpen(true)}
            >
              <Shield className="h-5 w-5" />
              <span>Protect Streak</span>
            </Button>
          )}
        </div>
      </div>

      <Dialog open={isWaterDialogOpen} onOpenChange={setIsWaterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Water Intake</DialogTitle>
            <DialogDescription>
              How much water did you drink in milliliters?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="water-amount">Amount (mL)</Label>
              <Input
                id="water-amount"
                type="number"
                min="50"
                max="5000"
                step="50"
                value={waterAmount}
                onChange={(e) => setWaterAmount(parseInt(e.target.value) || 250)}
                data-testid="input-water-amount"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsWaterDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleLogWater} 
                disabled={logWaterMutation.isPending}
                data-testid="button-save-water"
              >
                {logWaterMutation.isPending ? 'Logging...' : 'Log Water'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isStreakFreezeDialogOpen} onOpenChange={setIsStreakFreezeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Use Streak Freeze Token?</AlertDialogTitle>
            <AlertDialogDescription>
              This will protect your {stats?.currentStreak}-day streak from breaking. You have {stats?.streakFreezeTokens} token(s) remaining this month.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-freeze">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => useStreakFreezeMutation.mutate()}
              disabled={useStreakFreezeMutation.isPending}
              data-testid="button-confirm-freeze"
            >
              {useStreakFreezeMutation.isPending ? "Using..." : "Use Token"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
