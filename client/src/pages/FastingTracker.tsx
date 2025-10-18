import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Clock, Flame, TrendingUp, PlayCircle, StopCircle, History, Calendar, Trophy, Award, Target } from "lucide-react";
import { formatDistanceToNow, format, differenceInHours, differenceInMinutes, parseISO } from "date-fns";

const FASTING_PROTOCOLS = [
  { value: "16:8", label: "16:8 (16h fast, 8h eating)", duration: 16 },
  { value: "18:6", label: "18:6 (18h fast, 6h eating)", duration: 18 },
  { value: "20:4", label: "20:4 (20h fast, 4h eating)", duration: 20 },
  { value: "OMAD", label: "OMAD (One Meal A Day)", duration: 23 },
  { value: "24h", label: "24 Hour Fast", duration: 24 },
  { value: "48h", label: "48 Hour Fast", duration: 48 },
  { value: "custom", label: "Custom Duration", duration: 0 },
];

const MOOD_OPTIONS = ["energized", "focused", "hungry", "weak", "neutral", "calm"];

const ACHIEVEMENTS = [
  { id: "first", name: "First Fast", description: "Complete your first fast", requirement: 1, icon: Trophy },
  { id: "streak-3", name: "3-Day Streak", description: "Fast 3 consecutive days", requirement: 3, icon: Flame },
  { id: "streak-7", name: "Week Warrior", description: "Fast 7 consecutive days", requirement: 7, icon: Flame },
  { id: "streak-14", name: "Fortnight Fighter", description: "Fast 14 consecutive days", requirement: 14, icon: Flame },
  { id: "streak-30", name: "Monthly Master", description: "Fast 30 consecutive days", requirement: 30, icon: Trophy },
  { id: "total-10", name: "Dedicated", description: "Complete 10 total fasts", requirement: 10, icon: Award },
  { id: "total-25", name: "Committed", description: "Complete 25 total fasts", requirement: 25, icon: Award },
  { id: "total-50", name: "Lifestyle", description: "Complete 50 total fasts", requirement: 50, icon: Award },
  { id: "total-100", name: "Century Club", description: "Complete 100 total fasts", requirement: 100, icon: Trophy },
];

export default function FastingTracker() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedProtocol, setSelectedProtocol] = useState("16:8");
  const [customDuration, setCustomDuration] = useState(16);
  const [mood, setMood] = useState("");
  const [energy, setEnergy] = useState(5);
  const [notes, setNotes] = useState("");
  const [breakReason, setBreakReason] = useState("");
  const [showEndDialog, setShowEndDialog] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: activeSession, isLoading: loadingActive } = useQuery({
    queryKey: ["/api/users", user?.id, "fasting-sessions", "active"],
    enabled: !!user?.id,
  });

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ["/api/users", user?.id, "fasting-sessions"],
    enabled: !!user?.id,
  });

  const { data: streakData } = useQuery({
    queryKey: ["/api/users", user?.id, "fasting-sessions", "streak"],
    enabled: !!user?.id,
  });

  const startMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/fasting-sessions`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "fasting-sessions"] });
      setNotes("");
      setMood("");
      setEnergy(5);
    },
  });

  const endMutation = useMutation({
    mutationFn: async (data: { status: string; breakReason?: string }) =>
      apiRequest("POST", `/api/users/${user?.id}/fasting-sessions/${activeSession.id}/end`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "fasting-sessions"] });
      setShowEndDialog(false);
      setBreakReason("");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PUT", `/api/users/${user?.id}/fasting-sessions/${activeSession.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "fasting-sessions"] });
    },
  });

  const handleStart = () => {
    const protocol = FASTING_PROTOCOLS.find(p => p.value === selectedProtocol);
    const duration = selectedProtocol === "custom" ? customDuration : protocol?.duration || 16;

    startMutation.mutate({
      protocol: selectedProtocol,
      startTime: new Date(),
      targetDuration: duration,
      status: "active",
      mood,
      energy: energy || 5,
      notes,
    });
  };

  const handleEnd = (status: "completed" | "broken") => {
    endMutation.mutate({
      status,
      breakReason: status === "broken" ? breakReason : undefined,
    });
  };

  const getElapsedTime = () => {
    if (!activeSession) return { hours: 0, minutes: 0, seconds: 0 };
    const start = parseISO(activeSession.startTime);
    const now = currentTime;
    const totalSeconds = Math.floor((now.getTime() - start.getTime()) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { hours, minutes, seconds };
  };

  const getProgress = () => {
    if (!activeSession) return 0;
    const start = parseISO(activeSession.startTime);
    const elapsed = differenceInMinutes(currentTime, start) / 60;
    return Math.min((elapsed / activeSession.targetDuration) * 100, 100);
  };

  const getUnlockedAchievements = () => {
    if (!streakData) return [];
    const currentStreak = streakData.currentStreak || 0;
    const longestStreak = streakData.longestStreak || 0;
    const totalCompleted = streakData.totalCompleted || 0;

    return ACHIEVEMENTS.filter(achievement => {
      if (achievement.id.startsWith("streak-")) {
        return longestStreak >= achievement.requirement;
      } else if (achievement.id.startsWith("total-")) {
        return totalCompleted >= achievement.requirement;
      } else if (achievement.id === "first") {
        return totalCompleted >= 1;
      }
      return false;
    });
  };

  const { hours, minutes, seconds } = getElapsedTime();
  const progress = getProgress();
  const unlockedAchievements = getUnlockedAchievements();

  if (loadingActive || loadingSessions) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Fasting Tracker</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedSessions = sessions.filter((s: any) => s.status === "completed");
  const totalFasts = completedSessions.length;
  const avgDuration = totalFasts > 0
    ? (completedSessions.reduce((sum: number, s: any) => sum + (s.actualDuration || 0), 0) / totalFasts).toFixed(1)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Fasting Tracker</h1>
          <p className="text-muted-foreground">Track your intermittent fasting and monitor autophagy</p>
        </div>
        {streakData && streakData.currentStreak > 0 && (
          <div className="text-right">
            <div className="flex items-center gap-2">
              <Flame className="w-6 h-6 text-primary" />
              <span className="text-3xl font-bold text-primary">{streakData.currentStreak}</span>
            </div>
            <p className="text-sm text-muted-foreground">day streak</p>
          </div>
        )}
      </div>

      {activeSession ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              Active Fast - {activeSession.protocol}
            </CardTitle>
            <CardDescription>
              Started {formatDistanceToNow(parseISO(activeSession.startTime), { addSuffix: true })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-2">
              <div className="text-6xl font-bold font-mono" data-testid="text-fasting-timer">
                {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </div>
              <p className="text-sm text-muted-foreground">
                Target: {activeSession.targetDuration} hours
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span className="text-muted-foreground">{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="h-3" data-testid="progress-fasting" />
              {progress >= 100 && (
                <Badge variant="default" className="w-fit">
                  Target Reached! Keep going for extended benefits
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className={`p-3 rounded-md border ${hours >= 12 ? 'bg-primary/10 border-primary' : 'bg-muted'}`}>
                <p className="text-xs text-muted-foreground">12h - Ketosis Begins</p>
                <p className="text-sm font-semibold">{hours >= 12 ? '✓' : `${Math.max(0, 12 - hours)}h`}</p>
              </div>
              <div className={`p-3 rounded-md border ${hours >= 16 ? 'bg-primary/10 border-primary' : 'bg-muted'}`}>
                <p className="text-xs text-muted-foreground">16h - Fat Burning</p>
                <p className="text-sm font-semibold">{hours >= 16 ? '✓' : `${Math.max(0, 16 - hours)}h`}</p>
              </div>
              <div className={`p-3 rounded-md border ${hours >= 18 ? 'bg-primary/10 border-primary' : 'bg-muted'}`}>
                <p className="text-xs text-muted-foreground">18h - Autophagy</p>
                <p className="text-sm font-semibold">{hours >= 18 ? '✓' : `${Math.max(0, 18 - hours)}h`}</p>
              </div>
              <div className={`p-3 rounded-md border ${hours >= 24 ? 'bg-primary/10 border-primary' : 'bg-muted'}`}>
                <p className="text-xs text-muted-foreground">24h - Peak Autophagy</p>
                <p className="text-sm font-semibold">{hours >= 24 ? '✓' : `${Math.max(0, 24 - hours)}h`}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                variant="default" 
                className="flex-1" 
                onClick={() => { setShowEndDialog(true); }} 
                data-testid="button-end-fast"
              >
                <StopCircle className="w-4 h-4 mr-2" />
                End Fast
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Start a New Fast</CardTitle>
            <CardDescription>Choose your fasting protocol and begin tracking</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="protocol">Fasting Protocol</Label>
              <Select value={selectedProtocol} onValueChange={setSelectedProtocol}>
                <SelectTrigger id="protocol" data-testid="select-protocol">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FASTING_PROTOCOLS.map(protocol => (
                    <SelectItem key={protocol.value} value={protocol.value}>
                      {protocol.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProtocol === "custom" && (
              <div className="space-y-2">
                <Label htmlFor="custom-duration">Custom Duration (hours)</Label>
                <Input
                  id="custom-duration"
                  type="number"
                  min="1"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(parseInt(e.target.value))}
                  data-testid="input-custom-duration"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="mood">Mood (optional)</Label>
              <Select value={mood} onValueChange={setMood}>
                <SelectTrigger id="mood" data-testid="select-mood">
                  <SelectValue placeholder="How are you feeling?" />
                </SelectTrigger>
                <SelectContent>
                  {MOOD_OPTIONS.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="energy">Starting Energy: {energy}/10</Label>
              <Slider
                id="energy"
                min={1}
                max={10}
                step={1}
                value={[energy]}
                onValueChange={(values) => setEnergy(values[0])}
                data-testid="input-energy"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="How are you feeling? What are your goals for this fast?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                data-testid="input-notes"
              />
            </div>

            <Button 
              type="button"
              className="w-full" 
              onClick={handleStart} 
              disabled={startMutation.isPending}
              data-testid="button-start-fast"
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              Start Fasting
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Streak Statistics */}
      {streakData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Current Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary" data-testid="text-current-streak">
                {streakData.currentStreak} {streakData.currentStreak === 1 ? 'day' : 'days'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Longest Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-longest-streak">
                {streakData.longestStreak} {streakData.longestStreak === 1 ? 'day' : 'days'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Target className="w-4 h-4" />
                Total Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-total-fasts">{streakData.totalCompleted}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Average Duration</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-avg-duration">{avgDuration}h</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Achievements */}
      {unlockedAchievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Achievements Unlocked
            </CardTitle>
            <CardDescription>You've earned {unlockedAchievements.length} achievement{unlockedAchievements.length !== 1 ? 's' : ''}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {unlockedAchievements.map((achievement) => {
                const Icon = achievement.icon;
                return (
                  <div 
                    key={achievement.id} 
                    className="p-4 rounded-md border bg-primary/5 border-primary/20"
                    data-testid={`achievement-${achievement.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <h3 className="font-semibold">{achievement.name}</h3>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Milestone */}
      {streakData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Next Milestone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ACHIEVEMENTS
                .filter(a => !unlockedAchievements.find(u => u.id === a.id))
                .slice(0, 3)
                .map((achievement) => {
                  const Icon = achievement.icon;
                  let progress = 0;
                  let current = 0;
                  
                  if (achievement.id.startsWith("streak-")) {
                    current = streakData.longestStreak || 0;
                    progress = Math.min((current / achievement.requirement) * 100, 100);
                  } else if (achievement.id.startsWith("total-")) {
                    current = streakData.totalCompleted || 0;
                    progress = Math.min((current / achievement.requirement) * 100, 100);
                  }

                  return (
                    <div key={achievement.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{achievement.name}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {current}/{achievement.requirement}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Fasting History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Fasting History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No fasting sessions yet. Start your first fast above!</p>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 10).map((session: any) => (
                <div key={session.id} className="flex items-center justify-between p-4 rounded-md border" data-testid={`card-session-${session.id}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={session.status === "completed" ? "default" : session.status === "active" ? "secondary" : "outline"}>
                        {session.status}
                      </Badge>
                      <span className="font-medium">{session.protocol}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {format(parseISO(session.startTime), "MMM dd, yyyy HH:mm")}
                      {session.actualDuration && ` - ${session.actualDuration}h`}
                    </p>
                    {session.notes && (
                      <p className="text-sm mt-1">{session.notes}</p>
                    )}
                  </div>
                  <div className="text-right">
                    {session.mood && <Badge variant="outline">{session.mood}</Badge>}
                    {session.energy && <p className="text-sm text-muted-foreground mt-1">Energy: {session.energy}/10</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* End Fast Dialog */}
      <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <DialogContent data-testid="dialog-end-fast">
          <DialogHeader>
            <DialogTitle>End Your Fast</DialogTitle>
            <DialogDescription>
              How did your fast go? You fasted for {hours}h {minutes}m.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="break-reason">Break Reason (if breaking early)</Label>
              <Textarea
                id="break-reason"
                placeholder="Why are you ending the fast early?"
                value={breakReason}
                onChange={(e) => setBreakReason(e.target.value)}
                data-testid="input-break-reason"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEndDialog(false)} data-testid="button-cancel-end">
              Cancel
            </Button>
            <Button variant="outline" onClick={() => handleEnd("broken")} disabled={endMutation.isPending} data-testid="button-break-fast">
              Break Fast
            </Button>
            <Button onClick={() => handleEnd("completed")} disabled={endMutation.isPending} data-testid="button-complete-fast">
              Complete Fast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
