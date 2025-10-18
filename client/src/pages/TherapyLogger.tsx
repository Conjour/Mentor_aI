import { useState } from "react";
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Snowflake, Flame as FlameIcon, Thermometer, Clock, TrendingUp, Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { PremiumFeatureGate } from "@/components/PremiumBadge";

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
  return (
    <PremiumFeatureGate>
      <TherapyLoggerContent />
    </PremiumFeatureGate>
  );
}

function TherapyLoggerContent() {
  const { user } = useAuth();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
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

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "therapy-sessions", { type: filterType !== "all" ? filterType : undefined }],
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("POST", `/api/users/${user?.id}/therapy-sessions`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "therapy-sessions"] });
      setShowAddDialog(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/therapy-sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "therapy-sessions"] });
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

  const handleSubmit = () => {
    createMutation.mutate({
      ...formData,
      temperature: formData.temperature ? parseFloat(formData.temperature) : null,
      duration: parseInt(formData.duration),
      recoveryImpact: formData.recoveryImpact || null,
    });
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Cold/Heat Therapy Logger</h1>
          <p className="text-muted-foreground">Track ice baths, cold showers, saunas, and recovery impact</p>
        </div>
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
              {filteredSessions.map((session: any) => {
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

      {/* Weekly Summary */}
      {sessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              This Week's Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold">{sessions.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Time</p>
                <p className="text-2xl font-bold">
                  {sessions.reduce((sum: number, s: any) => sum + s.duration, 0)} min
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Recovery</p>
                <p className="text-2xl font-bold">
                  {(sessions.reduce((sum: number, s: any) => sum + (s.recoveryImpact || 0), 0) / sessions.length).toFixed(1)}/10
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Most Common</p>
                <p className="text-2xl font-bold">
                  {(() => {
                    const counts = sessions.reduce((acc: any, s: any) => {
                      acc[s.type] = (acc[s.type] || 0) + 1;
                      return acc;
                    }, {});
                    const sorted = Object.entries(counts).sort((a: any, b: any) => b[1] - a[1]);
                    const mostCommonType = sorted[0]?.[0];
                    return THERAPY_TYPES.find(t => t.value === mostCommonType)?.label || "N/A";
                  })()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
