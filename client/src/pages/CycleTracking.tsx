import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Heart, AlertCircle, Droplet, Activity, Plus, X } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { MenstrualCycle } from "@shared/schema";

const COMMON_SYMPTOMS = [
  "Cramps", "Bloating", "Headache", "Fatigue", "Mood swings", 
  "Breast tenderness", "Acne", "Back pain", "Food cravings", "Nausea"
];

const MOOD_OPTIONS = ["Great", "Good", "Neutral", "Low", "Very Low"];

export default function CycleTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    cycleLength: "",
    periodLength: "",
    mood: "",
    notes: ""
  });

  const { data: cycles = [], isLoading } = useQuery<MenstrualCycle[]>({
    queryKey: [`/api/users/${user?.id}/menstrual-cycles`],
    enabled: !!user,
  });

  const { data: currentPhase } = useQuery<{ phase: string; dayOfCycle: number } | null>({
    queryKey: [`/api/users/${user?.id}/cycle-phase`],
    enabled: !!user,
  });

  const createCycleMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", `/api/users/${user?.id}/menstrual-cycles`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/menstrual-cycles`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/cycle-phase`] });
      toast({
        title: "Cycle logged",
        description: "Your menstrual cycle has been recorded",
      });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log cycle",
        variant: "destructive",
      });
    },
  });

  const updateCycleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PATCH", `/api/users/${user?.id}/menstrual-cycles/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/menstrual-cycles`] });
      toast({
        title: "Cycle updated",
        description: "Your menstrual cycle has been updated",
      });
    },
  });

  const deleteCycleMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/users/${user?.id}/menstrual-cycles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/menstrual-cycles`] });
      toast({
        title: "Cycle deleted",
        description: "Your menstrual cycle has been removed",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      startDate: "",
      endDate: "",
      cycleLength: "",
      periodLength: "",
      mood: "",
      notes: ""
    });
    setSelectedSymptoms([]);
  };

  const handleSubmit = () => {
    if (!formData.startDate) {
      toast({
        title: "Missing information",
        description: "Please enter the start date",
        variant: "destructive",
      });
      return;
    }

    const data: any = {
      startDate: formData.startDate,
      symptoms: selectedSymptoms,
    };

    if (formData.endDate) data.endDate = formData.endDate;
    if (formData.cycleLength) data.cycleLength = parseInt(formData.cycleLength);
    if (formData.periodLength) data.periodLength = parseInt(formData.periodLength);
    if (formData.mood) data.mood = formData.mood;
    if (formData.notes) data.notes = formData.notes;

    createCycleMutation.mutate(data);
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case "menstrual": return "bg-red-500/20 text-red-700 dark:text-red-400";
      case "follicular": return "bg-blue-500/20 text-blue-700 dark:text-blue-400";
      case "ovulation": return "bg-pink-500/20 text-pink-700 dark:text-pink-400";
      case "luteal": return "bg-purple-500/20 text-purple-700 dark:text-purple-400";
      default: return "bg-gray-500/20 text-gray-700 dark:text-gray-400";
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case "menstrual": return <Droplet className="h-4 w-4" />;
      case "follicular": return <Activity className="h-4 w-4" />;
      case "ovulation": return <Heart className="h-4 w-4" />;
      case "luteal": return <Calendar className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading cycle data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold" data-testid="heading-cycle-tracking">Women's Health</h1>
          <p className="text-muted-foreground mt-1" data-testid="text-subtitle">Track your menstrual cycle and patterns</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          data-testid="button-log-cycle"
        >
          <Plus className="h-4 w-4 mr-2" />
          Log Cycle
        </Button>
      </div>

      {currentPhase && (
        <Card className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20 border-pink-200 dark:border-pink-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getPhaseIcon(currentPhase.phase)}
              Current Cycle Phase
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 flex-wrap">
              <Badge className={getPhaseColor(currentPhase.phase)} data-testid="badge-current-phase">
                {currentPhase.phase.charAt(0).toUpperCase() + currentPhase.phase.slice(1)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Day {currentPhase.dayOfCycle} of cycle
              </span>
            </div>
            {currentPhase.phase === "menstrual" && (
              <p className="text-sm text-muted-foreground mt-3">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                Consider lighter workouts and prioritize rest and iron-rich foods
              </p>
            )}
            {currentPhase.phase === "follicular" && (
              <p className="text-sm text-muted-foreground mt-3">
                <Activity className="h-4 w-4 inline mr-1" />
                Great time for strength training and learning new skills
              </p>
            )}
            {currentPhase.phase === "ovulation" && (
              <p className="text-sm text-muted-foreground mt-3">
                <Heart className="h-4 w-4 inline mr-1" />
                Peak energy - perfect for high-intensity workouts
              </p>
            )}
            {currentPhase.phase === "luteal" && (
              <p className="text-sm text-muted-foreground mt-3">
                <Calendar className="h-4 w-4 inline mr-1" />
                Focus on steady-state cardio and complex carbs
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-4">Cycle History</h2>
        {cycles.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No cycles logged yet. Start tracking to see insights!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {cycles.map((cycle) => {
              const cycleLength = cycle.cycleLength || (cycle.endDate ? differenceInDays(new Date(cycle.endDate), new Date(cycle.startDate)) : null);
              
              return (
                <Card key={cycle.id} className="hover-elevate" data-testid={`card-cycle-${cycle.id}`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{format(new Date(cycle.startDate), "MMM dd, yyyy")}</span>
                          </div>
                          {cycle.endDate && (
                            <span className="text-sm text-muted-foreground">
                              to {format(new Date(cycle.endDate), "MMM dd, yyyy")}
                            </span>
                          )}
                        </div>
                        
                        {(cycleLength || cycle.periodLength) && (
                          <div className="flex gap-4 text-sm">
                            {cycleLength && (
                              <span className="text-muted-foreground">Cycle: {cycleLength} days</span>
                            )}
                            {cycle.periodLength && (
                              <span className="text-muted-foreground">Period: {cycle.periodLength} days</span>
                            )}
                          </div>
                        )}

                        {cycle.symptoms && cycle.symptoms.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {cycle.symptoms.map((symptom) => (
                              <Badge key={symptom} variant="outline" className="text-xs">
                                {symptom}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {cycle.mood && (
                          <div className="flex items-center gap-2">
                            <Heart className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Mood: {cycle.mood}</span>
                          </div>
                        )}

                        {cycle.notes && (
                          <p className="text-sm text-muted-foreground italic">{cycle.notes}</p>
                        )}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteCycleMutation.mutate(cycle.id)}
                        data-testid={`button-delete-cycle-${cycle.id}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Log Menstrual Cycle</DialogTitle>
            <DialogDescription>
              Track your cycle to receive personalized insights
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  data-testid="input-start-date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date (optional)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  data-testid="input-end-date"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cycleLength">Cycle Length (days)</Label>
                <Input
                  id="cycleLength"
                  type="number"
                  placeholder="28"
                  value={formData.cycleLength}
                  onChange={(e) => setFormData({ ...formData, cycleLength: e.target.value })}
                  data-testid="input-cycle-length"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="periodLength">Period Length (days)</Label>
                <Input
                  id="periodLength"
                  type="number"
                  placeholder="5"
                  value={formData.periodLength}
                  onChange={(e) => setFormData({ ...formData, periodLength: e.target.value })}
                  data-testid="input-period-length"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Symptoms</Label>
              <div className="flex flex-wrap gap-2">
                {COMMON_SYMPTOMS.map((symptom) => (
                  <Badge
                    key={symptom}
                    variant={selectedSymptoms.includes(symptom) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleSymptom(symptom)}
                    data-testid={`symptom-${symptom.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {symptom}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mood">Mood</Label>
              <div className="flex gap-2">
                {MOOD_OPTIONS.map((mood) => (
                  <Badge
                    key={mood}
                    variant={formData.mood === mood ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setFormData({ ...formData, mood })}
                    data-testid={`mood-${mood.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {mood}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any additional observations..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                data-testid="input-notes"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createCycleMutation.isPending}
                data-testid="button-save-cycle"
              >
                {createCycleMutation.isPending ? "Saving..." : "Save Cycle"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
