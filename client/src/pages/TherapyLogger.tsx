import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Snowflake, Flame as FlameIcon, Thermometer, Clock, TrendingUp, Plus, BarChart3, Calendar, ListPlus } from "lucide-react";
import { format, parseISO, startOfWeek, startOfMonth, isWithinInterval, subDays, subWeeks, subMonths } from "date-fns";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToast } from "@/hooks/use-toast";

const THERAPY_TYPES = [
  { value: "ice_bath", label: "Ice Bath", icon: Snowflake, color: "text-blue-500" },
  { value: "cold_shower", label: "Cold Shower", icon: Snowflake, color: "text-cyan-500" },
  { value: "sauna", label: "Sauna", icon: FlameIcon, color: "text-orange-500" },
  { value: "hot_tub", label: "Hot Tub", icon: FlameIcon, color: "text-red-500" },
  { value: "contrast", label: "Contrast Therapy", icon: Thermometer, color: "text-purple-500" },
];

const INTENSITY_OPTIONS = ["light", "moderate", "intense"];
const MOOD_OPTIONS = ["invigorated", "relaxed", "painful", "energized", "calm", "focused"];

export default function TherapyLogger() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [insightsTab, setInsightsTab] = useState<string>("weekly");
  const [formData, setFormData] = useState({
    type: "ice_bath",
    temperature: "",
    duration: "",
    date: format(new Date(), "yyyy-MM-dd"),
    sessionTime: format(new Date(), "HH:mm"),
    intensity: "moderate",
    mood: "",
    recoveryImpact: 5,
    notes: "",
  });

  // Bulk logging state
  const [bulkFormData, setBulkFormData] = useState({
    type: "ice_bath",
    temperature: "",
    duration: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: format(new Date(), "yyyy-MM-dd"),
    sessionTime: format(new Date(), "HH:mm"),
    intensity: "moderate",
    mood: "",
    recoveryImpact: 5,
    notes: "",
    numberOfSessions: "1",
  });

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/therapy-sessions`],
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/therapy-sessions`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/therapy-sessions`] });
      setShowAddDialog(false);
      resetForm();
    },
  });

  const bulkCreateMutation = useMutation({
    mutationFn: async (sessions: any[]) => {
      // Create all sessions sequentially
      const promises = sessions.map(session =>
        apiRequest("POST", `/api/users/${user?.id}/therapy-sessions`, session)
      );
      return Promise.all(promises);
    },
    onSuccess: (_, sessions) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/therapy-sessions`] });
      setShowBulkDialog(false);
      resetBulkForm();
      toast({
        title: "Success",
        description: `Created ${sessions.length} therapy sessions`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create therapy sessions",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/therapy-sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/therapy-sessions`] });
    },
  });

  const resetForm = () => {
    setFormData({
      type: "ice_bath",
      temperature: "",
      duration: "",
      date: format(new Date(), "yyyy-MM-dd"),
      sessionTime: format(new Date(), "HH:mm"),
      intensity: "moderate",
      mood: "",
      recoveryImpact: 5,
      notes: "",
    });
  };

  const resetBulkForm = () => {
    setBulkFormData({
      type: "ice_bath",
      temperature: "",
      duration: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      endDate: format(new Date(), "yyyy-MM-dd"),
      sessionTime: format(new Date(), "HH:mm"),
      intensity: "moderate",
      mood: "",
      recoveryImpact: 5,
      notes: "",
      numberOfSessions: "1",
    });
  };

  const handleSubmit = () => {
    createMutation.mutate({
      ...formData,
      temperature: formData.temperature ? parseFloat(formData.temperature) : null,
      duration: parseInt(formData.duration),
      recoveryImpact: formData.recoveryImpact || null,
    });
  };

  const handleBulkSubmit = () => {
    // Validate number of sessions
    const numSessions = parseInt(bulkFormData.numberOfSessions);
    if (!numSessions || numSessions < 1 || numSessions > 100) {
      toast({
        title: "Invalid number of sessions",
        description: "Please enter a number between 1 and 100",
        variant: "destructive",
      });
      return;
    }

    // Validate required fields
    if (!bulkFormData.duration) {
      toast({
        title: "Duration required",
        description: "Please enter a duration for the therapy sessions",
        variant: "destructive",
      });
      return;
    }

    const duration = parseInt(bulkFormData.duration);
    if (isNaN(duration) || duration < 1) {
      toast({
        title: "Invalid duration",
        description: "Please enter a valid duration in minutes",
        variant: "destructive",
      });
      return;
    }

    if (!bulkFormData.startDate) {
      toast({
        title: "Start date required",
        description: "Please select a start date for the sessions",
        variant: "destructive",
      });
      return;
    }

    if (!bulkFormData.endDate) {
      toast({
        title: "End date required",
        description: "Please select an end date for the sessions",
        variant: "destructive",
      });
      return;
    }

    if (!bulkFormData.sessionTime) {
      toast({
        title: "Session time required",
        description: "Please select a time for the sessions",
        variant: "destructive",
      });
      return;
    }

    // Validate dates
    const startDate = new Date(bulkFormData.startDate);
    const endDate = new Date(bulkFormData.endDate);
    
    if (isNaN(startDate.getTime())) {
      toast({
        title: "Invalid start date",
        description: "Please select a valid start date",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(endDate.getTime())) {
      toast({
        title: "Invalid end date",
        description: "Please select a valid end date",
        variant: "destructive",
      });
      return;
    }

    if (endDate < startDate) {
      toast({
        title: "Invalid date range",
        description: "End date must be on or after start date",
        variant: "destructive",
      });
      return;
    }

    // Calculate the number of days in the range (inclusive)
    const daysDiff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    if (numSessions > daysDiff * 5) {
      toast({
        title: "Too many sessions",
        description: `For a ${daysDiff}-day range, maximum ${daysDiff * 5} sessions recommended`,
        variant: "destructive",
      });
      return;
    }

    const sessions = [];
    
    // Distribute sessions evenly across the date range using floor + remainder distribution
    const baseSessionsPerDay = Math.floor(numSessions / daysDiff);
    const remainderSessions = numSessions % daysDiff;
    
    for (let i = 0; i < daysDiff; i++) {
      const sessionDate = new Date(bulkFormData.startDate);
      sessionDate.setDate(sessionDate.getDate() + i);
      
      // Calculate sessions for this day: base amount + 1 if this day gets a remainder session
      const sessionsForThisDay = baseSessionsPerDay + (i < remainderSessions ? 1 : 0);
      
      // Create all sessions for this day
      for (let j = 0; j < sessionsForThisDay; j++) {
        sessions.push({
          type: bulkFormData.type,
          temperature: bulkFormData.temperature ? parseFloat(bulkFormData.temperature) : null,
          duration: duration,
          date: format(sessionDate, "yyyy-MM-dd"),
          sessionTime: bulkFormData.sessionTime,
          intensity: bulkFormData.intensity,
          mood: bulkFormData.mood || null,
          recoveryImpact: bulkFormData.recoveryImpact || null,
          notes: bulkFormData.notes || null,
        });
      }
    }

    bulkCreateMutation.mutate(sessions);
  };

  const getTypeStats = (type: string) => {
    const typeSessions = sessions.filter((s: any) => s.type === type);
    return {
      count: typeSessions.length,
      avgDuration: typeSessions.length > 0
        ? (typeSessions.reduce((sum: number, s: any) => sum + s.duration, 0) / typeSessions.length).toFixed(1)
        : 0,
      lastSession: typeSessions.length > 0 ? typeSessions[0].date : null,
    };
  };

  const getInsightsData = (period: 'weekly' | 'monthly' | 'all') => {
    const now = new Date();
    let filteredSessions = sessions;

    if (period === 'weekly') {
      const weekStart = subDays(now, 7);
      filteredSessions = sessions.filter((s: any) => new Date(s.date) >= weekStart);
    } else if (period === 'monthly') {
      const monthStart = subDays(now, 30);
      filteredSessions = sessions.filter((s: any) => new Date(s.date) >= monthStart);
    }

    const totalSessions = filteredSessions.length;
    const totalTime = filteredSessions.reduce((sum: number, s: any) => sum + s.duration, 0);
    const avgRecovery = totalSessions > 0
      ? (filteredSessions.reduce((sum: number, s: any) => sum + (s.recoveryImpact || 0), 0) / totalSessions).toFixed(1)
      : 0;
    const avgDuration = totalSessions > 0 ? (totalTime / totalSessions).toFixed(1) : 0;

    const typeCounts = filteredSessions.reduce((acc: any, s: any) => {
      acc[s.type] = (acc[s.type] || 0) + 1;
      return acc;
    }, {});
    const sorted = Object.entries(typeCounts).sort((a: any, b: any) => b[1] - a[1]);
    const mostCommonType = sorted[0]?.[0];
    const mostCommon = THERAPY_TYPES.find(t => t.value === mostCommonType)?.label || "N/A";

    return {
      totalSessions,
      totalTime,
      avgRecovery,
      avgDuration,
      mostCommon,
      sessions: filteredSessions,
    };
  };

  const getTrendChartData = (period: 'weekly' | 'monthly' | 'all') => {
    const now = new Date();
    let days = 30;
    
    if (period === 'weekly') days = 7;
    else if (period === 'monthly') days = 30;
    else days = 90;

    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(now, i);
      const dateStr = format(date, 'MM/dd');
      const daySessions = sessions.filter((s: any) => 
        format(parseISO(s.date), 'MM/dd') === dateStr
      );

      const avgRecovery = daySessions.length > 0
        ? daySessions.reduce((sum: number, s: any) => sum + (s.recoveryImpact || 0), 0) / daySessions.length
        : 0;
      
      const totalDuration = daySessions.reduce((sum: number, s: any) => sum + s.duration, 0);

      data.push({
        date: dateStr,
        recovery: parseFloat(avgRecovery.toFixed(1)),
        duration: totalDuration,
        sessions: daySessions.length,
      });
    }

    return data;
  };

  const getTypeDistribution = (period: 'weekly' | 'monthly' | 'all') => {
    const insights = getInsightsData(period);
    const typeCounts = insights.sessions.reduce((acc: any, s: any) => {
      const therapyType = THERAPY_TYPES.find(t => t.value === s.type);
      const label = therapyType?.label || s.type;
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(typeCounts).map(([name, count]) => ({
      name,
      count,
    }));
  };

  const filteredSessions = filterType === "all" ? sessions : sessions.filter((s: any) => s.type === filterType);

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Cold/Heat Therapy Logger</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const weeklyInsights = getInsightsData('weekly');
  const monthlyInsights = getInsightsData('monthly');
  const allTimeInsights = getInsightsData('all');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Cold/Heat Therapy Logger</h1>
          <p className="text-muted-foreground">Track ice baths, cold showers, saunas, and recovery impact</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-bulk-log">
                <ListPlus className="w-4 h-4 mr-2" />
                Bulk Log
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="dialog-bulk-log">
              <DialogHeader>
                <DialogTitle>Bulk Log Sessions</DialogTitle>
                <DialogDescription>Log multiple therapy sessions with the same settings</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="bulk-type">Therapy Type</Label>
                  <Select value={bulkFormData.type} onValueChange={(value) => setBulkFormData({ ...bulkFormData, type: value })}>
                    <SelectTrigger id="bulk-type" data-testid="select-bulk-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {THERAPY_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bulk-sessions">Number of Sessions</Label>
                  <Input
                    id="bulk-sessions"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="e.g., 14"
                    value={bulkFormData.numberOfSessions}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, numberOfSessions: e.target.value })}
                    data-testid="input-bulk-sessions"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="bulk-start-date">Start Date</Label>
                    <Input
                      id="bulk-start-date"
                      type="date"
                      value={bulkFormData.startDate}
                      onChange={(e) => setBulkFormData({ ...bulkFormData, startDate: e.target.value })}
                      data-testid="input-bulk-start-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bulk-end-date">End Date</Label>
                    <Input
                      id="bulk-end-date"
                      type="date"
                      value={bulkFormData.endDate}
                      onChange={(e) => setBulkFormData({ ...bulkFormData, endDate: e.target.value })}
                      data-testid="input-bulk-end-date"
                    />
                  </div>
                </div>

                {bulkFormData.startDate && bulkFormData.endDate && parseInt(bulkFormData.numberOfSessions) > 0 && (() => {
                  const start = new Date(bulkFormData.startDate);
                  const end = new Date(bulkFormData.endDate);
                  const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                  const numSessions = parseInt(bulkFormData.numberOfSessions);
                  const baseSessionsPerDay = Math.floor(numSessions / days);
                  const remainderSessions = numSessions % days;
                  
                  return days > 0 && end >= start ? (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm font-medium">Distribution Summary</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {days} day{days !== 1 ? 's' : ''} • Average: {(numSessions / days).toFixed(2)} sessions/day
                      </p>
                      {remainderSessions > 0 ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {baseSessionsPerDay + 1} sessions on first {remainderSessions} day{remainderSessions !== 1 ? 's' : ''}, {baseSessionsPerDay} on remaining days
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {baseSessionsPerDay} session{baseSessionsPerDay !== 1 ? 's' : ''} per day
                        </p>
                      )}
                    </div>
                  ) : null;
                })()}

                <div className="space-y-2">
                  <Label htmlFor="bulk-time">Session Time</Label>
                  <Input
                    id="bulk-time"
                    type="time"
                    value={bulkFormData.sessionTime}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, sessionTime: e.target.value })}
                    data-testid="input-bulk-time"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="bulk-duration">Duration (minutes)</Label>
                    <Input
                      id="bulk-duration"
                      type="number"
                      min="1"
                      placeholder="e.g., 3"
                      value={bulkFormData.duration}
                      onChange={(e) => setBulkFormData({ ...bulkFormData, duration: e.target.value })}
                      data-testid="input-bulk-duration"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bulk-temperature">Temperature (°C)</Label>
                    <Input
                      id="bulk-temperature"
                      type="number"
                      step="0.1"
                      placeholder="e.g., 4.0"
                      value={bulkFormData.temperature}
                      onChange={(e) => setBulkFormData({ ...bulkFormData, temperature: e.target.value })}
                      data-testid="input-bulk-temperature"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bulk-intensity">Intensity</Label>
                  <Select value={bulkFormData.intensity} onValueChange={(value) => setBulkFormData({ ...bulkFormData, intensity: value })}>
                    <SelectTrigger id="bulk-intensity" data-testid="select-bulk-intensity">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INTENSITY_OPTIONS.map(intensity => (
                        <SelectItem key={intensity} value={intensity}>{intensity}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bulk-mood">Mood After Session</Label>
                  <Select value={bulkFormData.mood} onValueChange={(value) => setBulkFormData({ ...bulkFormData, mood: value })}>
                    <SelectTrigger id="bulk-mood" data-testid="select-bulk-mood">
                      <SelectValue placeholder="Select mood" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOOD_OPTIONS.map(mood => (
                        <SelectItem key={mood} value={mood}>{mood}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bulk-recovery">Recovery Impact: {bulkFormData.recoveryImpact}/10</Label>
                  <Input
                    id="bulk-recovery"
                    type="range"
                    min="1"
                    max="10"
                    value={bulkFormData.recoveryImpact}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, recoveryImpact: parseInt(e.target.value) })}
                    data-testid="input-bulk-recovery"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bulk-notes">Notes (optional)</Label>
                  <Textarea
                    id="bulk-notes"
                    placeholder="Common notes for all sessions"
                    value={bulkFormData.notes}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, notes: e.target.value })}
                    data-testid="input-bulk-notes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowBulkDialog(false)} data-testid="button-bulk-cancel">
                  Cancel
                </Button>
                <Button 
                  onClick={handleBulkSubmit} 
                  disabled={!bulkFormData.duration || !bulkFormData.numberOfSessions || parseInt(bulkFormData.numberOfSessions) < 1 || bulkCreateMutation.isPending} 
                  data-testid="button-bulk-submit"
                >
                  {bulkCreateMutation.isPending ? "Creating..." : `Log ${parseInt(bulkFormData.numberOfSessions) > 0 ? bulkFormData.numberOfSessions : '0'} Session${parseInt(bulkFormData.numberOfSessions) !== 1 ? 's' : ''}`}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-session">
                <Plus className="w-4 h-4 mr-2" />
                Log Session
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md" data-testid="dialog-add-session">
            <DialogHeader>
              <DialogTitle>Log Therapy Session</DialogTitle>
              <DialogDescription>Record your cold or heat therapy session</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="type">Therapy Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger id="type" data-testid="select-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {THERAPY_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    data-testid="input-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.sessionTime}
                    onChange={(e) => setFormData({ ...formData, sessionTime: e.target.value })}
                    data-testid="input-time"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    placeholder="e.g., 3"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    data-testid="input-duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    placeholder="e.g., 4.0"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    data-testid="input-temperature"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="intensity">Intensity</Label>
                <Select value={formData.intensity} onValueChange={(value) => setFormData({ ...formData, intensity: value })}>
                  <SelectTrigger id="intensity" data-testid="select-intensity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INTENSITY_OPTIONS.map(intensity => (
                      <SelectItem key={intensity} value={intensity}>{intensity}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mood">Mood After Session</Label>
                <Select value={formData.mood} onValueChange={(value) => setFormData({ ...formData, mood: value })}>
                  <SelectTrigger id="mood" data-testid="select-mood">
                    <SelectValue placeholder="Select mood" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOOD_OPTIONS.map(mood => (
                      <SelectItem key={mood} value={mood}>{mood}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recovery">Recovery Impact: {formData.recoveryImpact}/10</Label>
                <Input
                  id="recovery"
                  type="range"
                  min="1"
                  max="10"
                  value={formData.recoveryImpact}
                  onChange={(e) => setFormData({ ...formData, recoveryImpact: parseInt(e.target.value) })}
                  data-testid="input-recovery"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="How did you feel during and after?"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  data-testid="input-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)} data-testid="button-cancel">
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.duration || createMutation.isPending} data-testid="button-submit">
                Log Session
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Therapy Type Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {THERAPY_TYPES.map(therapy => {
          const stats = getTypeStats(therapy.value);
          const Icon = therapy.icon;
          return (
            <Card 
              key={therapy.value} 
              className={`hover-elevate cursor-pointer ${filterType === therapy.value ? 'border-primary' : ''}`}
              onClick={() => setFilterType(filterType === therapy.value ? "all" : therapy.value)}
              data-testid={`card-type-${therapy.value}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">{therapy.label}</CardTitle>
                  <Icon className={`w-5 h-5 ${therapy.color}`} />
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-2xl font-bold">{stats.count} sessions</p>
                <p className="text-sm text-muted-foreground">Avg: {stats.avgDuration} min</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Insights Dashboard */}
      {sessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Insights Dashboard
            </CardTitle>
            <CardDescription>Track your therapy sessions over time</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={insightsTab} onValueChange={setInsightsTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="weekly" data-testid="tab-weekly">Last 7 Days</TabsTrigger>
                <TabsTrigger value="monthly" data-testid="tab-monthly">Last 30 Days</TabsTrigger>
                <TabsTrigger value="all" data-testid="tab-all">All Time</TabsTrigger>
              </TabsList>

              {/* Weekly Tab */}
              <TabsContent value="weekly" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Sessions</p>
                    <p className="text-2xl font-bold" data-testid="text-weekly-sessions">{weeklyInsights.totalSessions}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                    <p className="text-2xl font-bold" data-testid="text-weekly-time">{weeklyInsights.totalTime} min</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Recovery</p>
                    <p className="text-2xl font-bold" data-testid="text-weekly-recovery">{weeklyInsights.avgRecovery}/10</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Duration</p>
                    <p className="text-2xl font-bold" data-testid="text-weekly-duration">{weeklyInsights.avgDuration} min</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Recovery Trend</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={getTrendChartData('weekly')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="recovery" stroke="#14b8a6" name="Recovery Impact" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Session Distribution</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={getTypeDistribution('weekly')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8b5cf6" name="Sessions" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>

              {/* Monthly Tab */}
              <TabsContent value="monthly" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Sessions</p>
                    <p className="text-2xl font-bold" data-testid="text-monthly-sessions">{monthlyInsights.totalSessions}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                    <p className="text-2xl font-bold" data-testid="text-monthly-time">{monthlyInsights.totalTime} min</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Recovery</p>
                    <p className="text-2xl font-bold" data-testid="text-monthly-recovery">{monthlyInsights.avgRecovery}/10</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Duration</p>
                    <p className="text-2xl font-bold" data-testid="text-monthly-duration">{monthlyInsights.avgDuration} min</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Recovery Trend (30 Days)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={getTrendChartData('monthly')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="recovery" stroke="#14b8a6" name="Recovery Impact" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Session Distribution</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={getTypeDistribution('monthly')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8b5cf6" name="Sessions" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>

              {/* All Time Tab */}
              <TabsContent value="all" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Sessions</p>
                    <p className="text-2xl font-bold" data-testid="text-alltime-sessions">{allTimeInsights.totalSessions}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                    <p className="text-2xl font-bold" data-testid="text-alltime-time">{allTimeInsights.totalTime} min</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Recovery</p>
                    <p className="text-2xl font-bold" data-testid="text-alltime-recovery">{allTimeInsights.avgRecovery}/10</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Most Common</p>
                    <p className="text-lg font-bold" data-testid="text-alltime-common">{allTimeInsights.mostCommon}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Recovery Trend (90 Days)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={getTrendChartData('all')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="recovery" stroke="#14b8a6" name="Recovery Impact" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-3">Session Distribution (All Time)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={getTypeDistribution('all')}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8b5cf6" name="Sessions" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Session History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Session History {filterType !== "all" && `- ${THERAPY_TYPES.find(t => t.value === filterType)?.label}`}
            </CardTitle>
            {filterType !== "all" && (
              <Button variant="outline" size="sm" onClick={() => setFilterType("all")} data-testid="button-clear-filter">
                Show All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filteredSessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {filterType === "all" 
                ? "No therapy sessions yet. Log your first session above!" 
                : "No sessions for this therapy type yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredSessions.slice(0, 10).map((session: any) => {
                const therapyType = THERAPY_TYPES.find(t => t.value === session.type);
                const Icon = therapyType?.icon || Thermometer;
                return (
                  <div 
                    key={session.id} 
                    className="flex items-start justify-between p-4 rounded-md border hover-elevate"
                    data-testid={`card-session-${session.id}`}
                  >
                    <div className="flex gap-3 flex-1">
                      <div className={`mt-1 ${therapyType?.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{therapyType?.label}</span>
                          <Badge variant="outline">{session.intensity}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{format(parseISO(session.date), "MMM dd, yyyy")}</span>
                          <span>•</span>
                          <span>{session.duration} min</span>
                          {session.temperature && (
                            <>
                              <span>•</span>
                              <span>{session.temperature}°C</span>
                            </>
                          )}
                        </div>
                        {session.mood && (
                          <Badge variant="secondary" className="mt-1">{session.mood}</Badge>
                        )}
                        {session.notes && (
                          <p className="text-sm mt-2">{session.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {session.recoveryImpact && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Recovery: </span>
                          <span className="font-semibold">{session.recoveryImpact}/10</span>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(session.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-${session.id}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
