import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Flame, Check, X, Sparkles } from "lucide-react";
import type { Habit, HabitLog } from "@shared/schema";
import { format, subDays } from "date-fns";

const HABIT_TEMPLATES = [
  { name: "Drink 8 Glasses of Water", description: "Stay hydrated throughout the day", icon: "💧", color: "bg-blue-500", frequency: "daily" },
  { name: "Meditate", description: "Practice mindfulness for 10 minutes", icon: "🧘", color: "bg-purple-500", frequency: "daily" },
  { name: "Exercise", description: "Get 30 minutes of physical activity", icon: "🏃", color: "bg-red-500", frequency: "daily" },
  { name: "Read", description: "Read for 20 minutes before bed", icon: "📚", color: "bg-amber-500", frequency: "daily" },
  { name: "Journal", description: "Write down thoughts and reflections", icon: "✍️", color: "bg-pink-500", frequency: "daily" },
  { name: "Practice Gratitude", description: "List 3 things you're grateful for", icon: "🙏", color: "bg-green-500", frequency: "daily" },
];

const ICON_OPTIONS = ["💧", "🧘", "🏃", "📚", "✍️", "🙏", "🎯", "💪", "🌟", "⭐", "🔥", "💚"];
const COLOR_OPTIONS = [
  { name: "Blue", value: "bg-blue-500" },
  { name: "Purple", value: "bg-purple-500" },
  { name: "Red", value: "bg-red-500" },
  { name: "Amber", value: "bg-amber-500" },
  { name: "Pink", value: "bg-pink-500" },
  { name: "Green", value: "bg-green-500" },
  { name: "Teal", value: "bg-teal-500" },
  { name: "Indigo", value: "bg-indigo-500" },
];

export default function Habits() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [newHabit, setNewHabit] = useState({
    name: "",
    description: "",
    icon: "🎯",
    color: "bg-teal-500",
    frequency: "daily",
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const last7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd')).reverse();

  const { data: habits = [], isLoading } = useQuery<Habit[]>({
    queryKey: [`/api/users/${user?.id}/habits`],
    enabled: !!user?.id,
  });

  const createHabitMutation = useMutation({
    mutationFn: async (data: typeof newHabit) => {
      return apiRequest("POST", `/api/users/${user?.id}/habits`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/habits`] });
      toast({ title: "Habit created successfully!" });
      setIsCreateDialogOpen(false);
      setNewHabit({ name: "", description: "", icon: "🎯", color: "bg-teal-500", frequency: "daily" });
    },
    onError: () => {
      toast({ title: "Failed to create habit", variant: "destructive" });
    },
  });

  const logHabitMutation = useMutation({
    mutationFn: async ({ habitId, date, completed }: { habitId: string; date: string; completed: boolean }) => {
      return apiRequest("POST", `/api/users/${user?.id}/habits/${habitId}/log`, { date, completed });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/habits`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/all-habit-logs`] });
      toast({ title: variables.completed ? "Great job! 🎉" : "Marked incomplete" });
    },
    onError: () => {
      toast({ title: "Failed to log habit", variant: "destructive" });
    },
  });

  // Fetch logs for ALL habits at once
  const { data: allHabitLogs = {} } = useQuery<Record<string, HabitLog[]>>({
    queryKey: [`/api/users/${user?.id}/all-habit-logs`],
    queryFn: async () => {
      const startDate = last7Days[0];
      const endDate = today;
      
      // Fetch logs for all habits
      const logsMap: Record<string, HabitLog[]> = {};
      await Promise.all(
        habits.map(async (habit) => {
          const response = await fetch(`/api/users/${user?.id}/habits/${habit.id}/logs?startDate=${startDate}&endDate=${endDate}`, {
            credentials: 'include'
          });
          if (response.ok) {
            logsMap[habit.id] = await response.json();
          } else {
            logsMap[habit.id] = [];
          }
        })
      );
      return logsMap;
    },
    enabled: !!user?.id && habits.length > 0,
  });

  const handleCreateFromTemplate = (template: typeof HABIT_TEMPLATES[0]) => {
    setNewHabit({
      name: template.name,
      description: template.description || "",
      icon: template.icon,
      color: template.color,
      frequency: template.frequency,
    });
    setIsTemplateDialogOpen(false);
    setIsCreateDialogOpen(true);
  };

  const handleCreateHabit = () => {
    if (!newHabit.name) {
      toast({ title: "Please enter a habit name", variant: "destructive" });
      return;
    }
    createHabitMutation.mutate(newHabit);
  };

  const handleToggleHabit = (habit: Habit, date: string) => {
    const habitLogsForHabit = allHabitLogs[habit.id] || [];
    const existingLog = habitLogsForHabit.find(log => log.date === date);
    const newCompletedStatus = !existingLog?.completed;
    logHabitMutation.mutate({ habitId: habit.id, date, completed: newCompletedStatus });
  };

  const getHabitStatus = (habit: Habit, date: string) => {
    const habitLogsForHabit = allHabitLogs[habit.id] || [];
    const log = habitLogsForHabit.find(log => log.date === date);
    return log?.completed || false;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading habits...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Habit Tracker</h1>
          <p className="text-muted-foreground">Build positive routines and track your progress</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsTemplateDialogOpen(true)}
            data-testid="button-templates"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Templates
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-habit">
            <Plus className="w-4 h-4 mr-2" />
            New Habit
          </Button>
        </div>
      </div>

      {habits.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No habits yet. Create your first one!</p>
            <Button onClick={() => setIsTemplateDialogOpen(true)}>
              <Sparkles className="w-4 h-4 mr-2" />
              Browse Templates
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {habits.map((habit) => (
            <Card
              key={habit.id}
              className="hover-elevate cursor-pointer"
              onClick={() => setSelectedHabit(selectedHabit?.id === habit.id ? null : habit)}
              data-testid={`card-habit-${habit.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-12 h-12 ${habit.color} rounded-full flex items-center justify-center text-2xl flex-shrink-0`}>
                      {habit.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base sm:text-xl break-words" data-testid={`text-habit-name-${habit.id}`}>
                        {habit.name}
                      </CardTitle>
                      {habit.description && (
                        <CardDescription className="mt-1 text-xs sm:text-sm break-words">{habit.description}</CardDescription>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="capitalize text-xs" data-testid={`badge-frequency-${habit.id}`}>
                      {habit.frequency}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs sm:text-sm">
                      <Flame className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500 flex-shrink-0" />
                      <span className="font-semibold" data-testid={`text-streak-${habit.id}`}>
                        {habit.currentStreak}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 justify-between">
                  {last7Days.map((date) => {
                    const isCompleted = getHabitStatus(habit, date);
                    const isToday = date === today;
                    return (
                      <button
                        key={date}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleHabit(habit, date);
                        }}
                        className={`flex-1 h-12 rounded-md border-2 transition-all flex items-center justify-center ${
                          isCompleted
                            ? `${habit.color} border-transparent text-white`
                            : isToday
                            ? 'border-primary'
                            : 'border-border hover-elevate'
                        }`}
                        data-testid={`button-log-${habit.id}-${date}`}
                      >
                        {isCompleted ? <Check className="w-5 h-5" /> : isToday ? <Plus className="w-5 h-5" /> : null}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  {last7Days.map((date) => (
                    <div key={date} className="flex-1 text-center">
                      {format(new Date(date), 'EEE')}
                    </div>
                  ))}
                </div>
                {selectedHabit?.id === habit.id && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Longest Streak</span>
                      <span className="text-sm font-semibold" data-testid={`text-longest-streak-${habit.id}`}>
                        {habit.longestStreak} days 🏆
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Habit Templates</DialogTitle>
            <DialogDescription>Choose a template to get started quickly</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {HABIT_TEMPLATES.map((template, index) => (
              <button
                key={index}
                onClick={() => handleCreateFromTemplate(template)}
                className="p-4 rounded-lg border-2 border-border hover-elevate active-elevate-2 text-left"
                data-testid={`button-template-${index}`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 ${template.color} rounded-full flex items-center justify-center text-xl`}>
                    {template.icon}
                  </div>
                  <div className="font-semibold">{template.name}</div>
                </div>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Habit</DialogTitle>
            <DialogDescription>Set up a new habit to track daily</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="habit-name">Habit Name</Label>
              <Input
                id="habit-name"
                placeholder="e.g., Morning Meditation"
                value={newHabit.name}
                onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                data-testid="input-habit-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="habit-description">Description (Optional)</Label>
              <Textarea
                id="habit-description"
                placeholder="What does this habit involve?"
                value={newHabit.description}
                onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                data-testid="input-habit-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="habit-icon">Icon</Label>
                <Select value={newHabit.icon} onValueChange={(value) => setNewHabit({ ...newHabit, icon: value })}>
                  <SelectTrigger data-testid="select-habit-icon">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((icon) => (
                      <SelectItem key={icon} value={icon}>
                        <span className="text-xl">{icon}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="habit-color">Color</Label>
                <Select value={newHabit.color} onValueChange={(value) => setNewHabit({ ...newHabit, color: value })}>
                  <SelectTrigger data-testid="select-habit-color">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLOR_OPTIONS.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 ${color.value} rounded`}></div>
                          {color.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="habit-frequency">Frequency</Label>
              <Select value={newHabit.frequency} onValueChange={(value) => setNewHabit({ ...newHabit, frequency: value })}>
                <SelectTrigger data-testid="select-habit-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateHabit}
                disabled={createHabitMutation.isPending}
                data-testid="button-save-habit"
              >
                {createHabitMutation.isPending ? 'Creating...' : 'Create Habit'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
