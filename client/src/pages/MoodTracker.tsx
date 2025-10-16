import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { format, subDays } from "date-fns";
import { CalendarIcon, Smile, Frown, Meh, Zap, Brain } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { MoodLog, InsertMoodLog } from "@shared/schema";

interface MoodTrends {
  averageMood: number | null;
  averageEnergy: number | null;
  averageStress: number | null;
  totalLogs: number;
}

const moodOptions = [
  { value: "Happy", label: "Happy", icon: "😊" },
  { value: "Content", label: "Content", icon: "😌" },
  { value: "Neutral", label: "Neutral", icon: "😐" },
  { value: "Stressed", label: "Stressed", icon: "😰" },
  { value: "Sad", label: "Sad", icon: "😢" },
  { value: "Anxious", label: "Anxious", icon: "😟" },
];

export default function MoodTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [date, setDate] = useState<Date>(new Date());
  const [selectedMood, setSelectedMood] = useState<string>("Neutral");
  const [energy, setEnergy] = useState<number[]>([5]);
  const [stress, setStress] = useState<number[]>([5]);
  const [notes, setNotes] = useState("");

  const endDate = new Date().toISOString().split('T')[0];
  const startDate = subDays(new Date(), 30).toISOString().split('T')[0];

  const { data: moodLogs = [], isLoading: logsLoading } = useQuery<MoodLog[]>({
    queryKey: ['/api/users', user?.id, 'mood-logs', startDate, endDate],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/mood-logs?startDate=${startDate}&endDate=${endDate}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch mood logs');
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: trends, isLoading: trendsLoading } = useQuery<MoodTrends>({
    queryKey: ['/api/users', user?.id, 'mood-logs', 'trends'],
    enabled: !!user?.id,
  });

  const createMoodLogMutation = useMutation({
    mutationFn: async (data: InsertMoodLog) => {
      return apiRequest('POST', `/api/users/${user?.id}/mood-logs`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (query) => 
        query.queryKey[0] === '/api/users' && 
        query.queryKey[1] === user?.id && 
        query.queryKey[2] === 'mood-logs'
      });
      toast({
        title: "Mood logged successfully!",
        description: "Your mood has been recorded.",
      });
      setNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log mood. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!user?.id) return;

    const moodData: InsertMoodLog = {
      userId: user.id,
      date: format(date, 'yyyy-MM-dd'),
      mood: selectedMood,
      energy: energy[0],
      stress: stress[0],
      notes: notes || undefined,
    };

    createMoodLogMutation.mutate(moodData);
  };

  const getMoodIcon = (mood: string) => {
    return moodOptions.find(m => m.value === mood)?.icon || "😐";
  };

  const chartData = moodLogs.slice(0, 30).reverse().map(log => ({
    date: format(new Date(log.date), 'MM/dd'),
    energy: log.energy,
    stress: log.stress,
  }));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mood Tracker</h1>
        <p className="text-muted-foreground">Track your daily mood, energy, and stress levels</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-mood-entry">
          <CardHeader>
            <CardTitle>Daily Mood Entry</CardTitle>
            <CardDescription>Log your mood for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    data-testid="button-date-picker"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(date, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => newDate && setDate(newDate)}
                    data-testid="calendar-date"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Mood</Label>
              <div className="grid grid-cols-3 gap-2">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    variant={selectedMood === mood.value ? "default" : "outline"}
                    className="h-auto py-3 flex flex-col gap-1"
                    onClick={() => setSelectedMood(mood.value)}
                    data-testid={`button-mood-${mood.value.toLowerCase()}`}
                  >
                    <span className="text-2xl">{mood.icon}</span>
                    <span className="text-xs">{mood.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Energy Level
                </Label>
                <span className="text-sm font-medium" data-testid="text-energy-value">{energy[0]}</span>
              </div>
              <Slider
                value={energy}
                onValueChange={setEnergy}
                max={10}
                min={1}
                step={1}
                data-testid="slider-energy"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  Stress Level
                </Label>
                <span className="text-sm font-medium" data-testid="text-stress-value">{stress[0]}</span>
              </div>
              <Slider
                value={stress}
                onValueChange={setStress}
                max={10}
                min={1}
                step={1}
                data-testid="slider-stress"
              />
            </div>

            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="How are you feeling today?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                data-testid="textarea-notes"
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={createMoodLogMutation.isPending}
              data-testid="button-submit-mood"
            >
              {createMoodLogMutation.isPending ? "Logging..." : "Log Mood"}
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-mood-trends">
          <CardHeader>
            <CardTitle>30-Day Trends</CardTitle>
            <CardDescription>Your average mood, energy, and stress levels</CardDescription>
          </CardHeader>
          <CardContent>
            {trendsLoading ? (
              <div className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">Loading trends...</p>
              </div>
            ) : trends && trends.totalLogs > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center" data-testid="trend-avg-mood">
                    <Smile className="w-6 h-6 mx-auto mb-1 text-primary" />
                    <p className="text-2xl font-bold">{trends.averageMood?.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Avg Mood</p>
                  </div>
                  <div className="text-center" data-testid="trend-avg-energy">
                    <Zap className="w-6 h-6 mx-auto mb-1 text-primary" />
                    <p className="text-2xl font-bold">{trends.averageEnergy?.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Avg Energy</p>
                  </div>
                  <div className="text-center" data-testid="trend-avg-stress">
                    <Brain className="w-6 h-6 mx-auto mb-1 text-primary" />
                    <p className="text-2xl font-bold">{trends.averageStress?.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Avg Stress</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Based on {trends.totalLogs} log{trends.totalLogs !== 1 ? 's' : ''}
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">No data yet. Start logging your mood!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card data-testid="card-mood-chart">
          <CardHeader>
            <CardTitle>Energy & Stress Trends</CardTitle>
            <CardDescription>Track your energy and stress levels over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  name="Energy"
                  data-testid="line-energy"
                />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke="hsl(var(--destructive))"
                  strokeWidth={2}
                  name="Stress"
                  data-testid="line-stress"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card data-testid="card-mood-history">
        <CardHeader>
          <CardTitle>Mood History</CardTitle>
          <CardDescription>Your recent mood logs</CardDescription>
        </CardHeader>
        <CardContent>
          {logsLoading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading history...</p>
            </div>
          ) : moodLogs.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">No mood logs yet. Start tracking today!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {moodLogs.slice(0, 30).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 p-4 rounded-lg border hover-elevate"
                  data-testid={`card-mood-log-${log.id}`}
                >
                  <span className="text-3xl" data-testid={`icon-mood-${log.id}`}>
                    {getMoodIcon(log.mood)}
                  </span>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium" data-testid={`text-mood-${log.id}`}>{log.mood}</p>
                      <p className="text-sm text-muted-foreground" data-testid={`text-date-${log.id}`}>
                        {format(new Date(log.date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span className="flex items-center gap-1" data-testid={`text-energy-${log.id}`}>
                        <Zap className="w-3 h-3" /> Energy: {log.energy}/10
                      </span>
                      <span className="flex items-center gap-1" data-testid={`text-stress-${log.id}`}>
                        <Brain className="w-3 h-3" /> Stress: {log.stress}/10
                      </span>
                    </div>
                    {log.notes && (
                      <p className="text-sm text-muted-foreground mt-2" data-testid={`text-notes-${log.id}`}>
                        {log.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
