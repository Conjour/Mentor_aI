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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Heart, AlertCircle, Droplet, Activity, Plus, X, Dumbbell, Zap, Flame, BookOpen } from "lucide-react";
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <CardTitle>Training Guide: Optimize Workouts by Cycle Phase</CardTitle>
          </div>
          <CardDescription>
            Learn how to adjust your strength training and cardio based on hormonal changes throughout your menstrual cycle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="menstrual" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6" data-testid="tabs-training-guide">
              <TabsTrigger value="menstrual" className="flex items-center gap-1" data-testid="tab-menstrual">
                <Droplet className="h-3 w-3" />
                <span className="hidden sm:inline">Menstrual</span>
              </TabsTrigger>
              <TabsTrigger value="follicular" className="flex items-center gap-1" data-testid="tab-follicular">
                <Activity className="h-3 w-3" />
                <span className="hidden sm:inline">Follicular</span>
              </TabsTrigger>
              <TabsTrigger value="ovulation" className="flex items-center gap-1" data-testid="tab-ovulation">
                <Heart className="h-3 w-3" />
                <span className="hidden sm:inline">Ovulation</span>
              </TabsTrigger>
              <TabsTrigger value="luteal" className="flex items-center gap-1" data-testid="tab-luteal">
                <Calendar className="h-3 w-3" />
                <span className="hidden sm:inline">Luteal</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="menstrual" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Droplet className="h-4 w-4 text-red-500" />
                    Menstrual Phase (Days 1-5)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Estrogen and progesterone are at their lowest levels. Energy may be low at the start, but begins to rise by day 3.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Strength Training</h4>
                      <p className="text-sm text-muted-foreground">
                        Listen to your body - some women feel fine to train normally, while others need rest. If training, focus on lighter weights with moderate reps. Don't push for PRs during this time.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Light to moderate weights (60-70% of your max)</li>
                        <li>Higher reps (12-15 range)</li>
                        <li>Focus on form and mind-muscle connection</li>
                        <li>By day 3, many women feel ready to increase intensity</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Cardio</h4>
                      <p className="text-sm text-muted-foreground">
                        Low-intensity, restorative movement is ideal. Exercise can actually reduce menstrual cramps and improve mood.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Walking or light jogging (20-30 minutes)</li>
                        <li>Gentle yoga or Pilates</li>
                        <li>Swimming or water aerobics</li>
                        <li>Stretching and mobility work</li>
                        <li>Avoid intense HIIT or long-distance running if cramping</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
                    <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">Key Tips</h4>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 list-disc list-inside space-y-1">
                        <li>Prioritize iron-rich foods (red meat, leafy greens, legumes)</li>
                        <li>Stay hydrated to reduce bloating</li>
                        <li>Get adequate rest and sleep</li>
                        <li>Don't skip workouts entirely - light movement helps!</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="follicular" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-500" />
                    Follicular Phase (Days 6-14)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Estrogen rises progressively while progesterone stays low. This is your prime time for building muscle and strength. Energy, stamina, and motivation are increasing!
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Strength Training</h4>
                      <p className="text-sm text-muted-foreground">
                        <strong>This is your power phase!</strong> Research shows muscle strength and anaerobic capacity are highest when estrogen peaks. Your body is most responsive to strength gains.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Progressive overload - increase weights, sets, or reps</li>
                        <li>Heavy compound lifts (squats, deadlifts, bench press)</li>
                        <li>Focus on 4-6 reps for strength building</li>
                        <li>8-12 reps for muscle hypertrophy</li>
                        <li>Train 4-5 times per week if you're advanced</li>
                        <li>Perfect time to learn new exercises or techniques</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Cardio</h4>
                      <p className="text-sm text-muted-foreground">
                        High energy levels make this ideal for challenging cardio sessions. Your body processes carbs more efficiently during this phase.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>HIIT workouts (2-3 times per week)</li>
                        <li>Running, cycling, or rowing intervals</li>
                        <li>Dance cardio or spin classes</li>
                        <li>Longer endurance sessions (45-60 minutes)</li>
                        <li>Plyometrics and jump training</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                    <Flame className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium text-green-900 dark:text-green-100">Maximize This Phase</h4>
                      <ul className="text-sm text-green-800 dark:text-green-200 list-disc list-inside space-y-1">
                        <li>Schedule your hardest training sessions here</li>
                        <li>Fuel with adequate carbs pre-workout</li>
                        <li>Track your PRs - you'll likely hit them now!</li>
                        <li>Recovery is faster, so you can train more frequently</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ovulation" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Heart className="h-4 w-4 text-pink-500" />
                    Ovulation Phase (Mid-cycle, ~1-2 days)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Estrogen peaks, testosterone surges, and progesterone begins rising. This is your absolute PEAK performance window - highest strength, motivation, and energy of your entire cycle!
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Strength Training</h4>
                      <p className="text-sm text-muted-foreground">
                        <strong>Best time to test your max lifts!</strong> You'll feel strongest and most powerful during this brief window.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Test 1-rep max lifts safely with a spotter</li>
                        <li>Most challenging strength sessions of your cycle</li>
                        <li>Heavy weights with low reps (3-5 range)</li>
                        <li>Complex movements requiring coordination</li>
                        <li>Perfect timing for strength competitions</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Cardio</h4>
                      <p className="text-sm text-muted-foreground">
                        Maximum energy levels support the most intense cardio workouts of your cycle.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Most intense HIIT sessions</li>
                        <li>Sprint intervals or hill repeats</li>
                        <li>Competition events or races</li>
                        <li>Long, challenging runs or bike rides</li>
                        <li>High-energy group fitness classes</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900">
                    <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium text-amber-900 dark:text-amber-100">Important Safety Note</h4>
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        Some research suggests increased ligament laxity during high-estrogen days, which may elevate ACL injury risk. Consider:
                      </p>
                      <ul className="text-sm text-amber-800 dark:text-amber-200 list-disc list-inside space-y-1 mt-1">
                        <li>Longer warm-ups (10-15 minutes)</li>
                        <li>Avoid overstretching - stick to normal range of motion</li>
                        <li>Focus on proper form and stability work</li>
                        <li>Include activation exercises for glutes and core</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="luteal" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-purple-500" />
                    Luteal Phase (Days 15-28)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Progesterone peaks, estrogen has a moderate second rise then both decline. Energy and endurance decline. Your body temperature rises (~0.4°C higher), affecting heat tolerance.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Strength Training</h4>
                      <p className="text-sm text-muted-foreground">
                        You can still strength train effectively, but this is a maintenance phase rather than a growth phase. Focus on technique and consistency.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Moderate weights with higher reps (10-15)</li>
                        <li>Reduce total volume (fewer sets per muscle group)</li>
                        <li>Train 3-4 times per week instead of 5-6</li>
                        <li>Focus on perfect form and technique</li>
                        <li>Don't expect to hit PRs - that's normal!</li>
                        <li>Consider a deload week as you approach menstruation</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium">Cardio</h4>
                      <p className="text-sm text-muted-foreground">
                        Shift to lower-intensity, steady-state cardio. Avoid breathless intervals - they'll feel much harder due to elevated body temperature.
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 mt-2">
                        <li>Steady-state cardio (zone 2 heart rate)</li>
                        <li>Outdoor walks or hikes (30-45 minutes)</li>
                        <li>Swimming or water aerobics</li>
                        <li>Restorative yoga and stretching</li>
                        <li>Pilates or barre classes</li>
                        <li>Light cycling or elliptical</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-900">
                    <AlertCircle className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="font-medium text-purple-900 dark:text-purple-100">Watch Out For</h4>
                      <ul className="text-sm text-purple-800 dark:text-purple-200 list-disc list-inside space-y-1">
                        <li><strong>Heat sensitivity:</strong> Avoid hot yoga, outdoor running in heat, or warm gyms - your elevated body temp makes you prone to overheating</li>
                        <li><strong>PMS symptoms:</strong> Bloating, fatigue, cravings, and mood changes may affect motivation - be kind to yourself</li>
                        <li><strong>Reduced endurance:</strong> Don't be discouraged if you can't match follicular-phase performance</li>
                        <li><strong>Nutrition:</strong> Focus on complex carbs, fiber, and magnesium-rich foods to manage cravings and energy</li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-3 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-2">Sample Week Structure</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• <strong>Mon/Wed/Fri:</strong> Moderate strength training (3 sets × 10-12 reps)</li>
                      <li>• <strong>Tue/Thu:</strong> 30-minute steady-state cardio or yoga</li>
                      <li>• <strong>Weekend:</strong> Active recovery - walks, stretching, or rest</li>
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Key Research Insights
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• <strong>Follicular-phase training may be superior</strong> for muscle strength and mass gains compared to luteal-phase training</li>
              <li>• <strong>Anaerobic capacity peaks</strong> during the follicular phase when estrogen is high</li>
              <li>• <strong>Individual variation is significant</strong> - track your own cycle to find what works best for you</li>
              <li>• <strong>Stay flexible</strong> - adjust based on how you feel, as cycle-to-cycle variation is normal</li>
            </ul>
          </div>
        </CardContent>
      </Card>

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
