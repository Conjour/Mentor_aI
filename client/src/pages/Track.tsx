import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FoodLogEntry } from "@/components/FoodLogEntry";
import { SupplementTracker } from "@/components/SupplementTracker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Camera, Footprints, Barcode, ScanLine, Sparkles, Dumbbell, Calendar, Target, Flame } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VoiceInput } from "@/components/VoiceInput";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { NutritionLabelScanner } from "@/components/NutritionLabelScanner";
import { lookupBarcode, parseNutritionLabel } from "@/lib/foodDatabase";
import type { FoodLog, SupplementLog, HealthMetrics, WaterLog, StepsLog, WorkoutPlan } from "@shared/schema";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function Track() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFoodDialogOpen, setIsFoodDialogOpen] = useState(false);
  const [isSupplementDialogOpen, setIsSupplementDialogOpen] = useState(false);
  const [isWaterDialogOpen, setIsWaterDialogOpen] = useState(false);
  const [isStepsDialogOpen, setIsStepsDialogOpen] = useState(false);
  const [scannerMode, setScannerMode] = useState<'none' | 'barcode' | 'ocr'>('none');
  const [waterAmount, setWaterAmount] = useState(250);
  const [stepsAmount, setStepsAmount] = useState(1000);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]);
  const [startTime, setStartTime] = useState("09:00");
  const [isScheduling, setIsScheduling] = useState(false);
  const [newFoodLog, setNewFoodLog] = useState({
    name: "",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [newSupplement, setNewSupplement] = useState({
    name: "",
    amount: 1,
    unit: "dose",
    dailyGoal: 1,
    timings: "",
  });
  
  const today = new Date().toISOString().split('T')[0];

  const { data: healthMetrics } = useQuery<HealthMetrics | null>({
    queryKey: ['/api/users', user?.id, 'health-metrics'],
    enabled: !!user?.id,
  });

  const { data: foodLogs = [] } = useQuery<FoodLog[]>({
    queryKey: ['/api/users', user?.id, 'food-logs'],
    enabled: !!user?.id,
  });

  const { data: supplementLogs = [] } = useQuery<SupplementLog[]>({
    queryKey: ['/api/users', user?.id, 'supplement-logs'],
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

  const { data: savedPlans, isLoading: isLoadingPlans } = useQuery<{ success: boolean; plans: WorkoutPlan[] }>({
    queryKey: ['/api/ai/saved-workout-plans'],
    enabled: !!user?.id,
  });

  const createFoodLogMutation = useMutation({
    mutationFn: async (data: typeof newFoodLog) => {
      return apiRequest('POST', `/api/users/${user?.id}/food-logs`, {
        ...data,
        date: today,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'food-logs'] });
      toast({
        title: "Food logged!",
        description: "Your meal has been added to today's log.",
      });
      setIsFoodDialogOpen(false);
      setNewFoodLog({
        name: "",
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log food",
        variant: "destructive",
      });
    },
  });

  const createSupplementLogMutation = useMutation({
    mutationFn: async (data: typeof newSupplement) => {
      return apiRequest('POST', `/api/users/${user?.id}/supplement-logs`, {
        name: data.name,
        amount: data.amount,
        unit: data.unit,
        dailyGoal: data.dailyGoal,
        timings: data.timings ? data.timings.split(',').map(t => t.trim()) : [],
        date: today,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'supplement-logs'] });
      toast({
        title: "Supplement logged!",
        description: "Your supplement has been added.",
      });
      setIsSupplementDialogOpen(false);
      setNewSupplement({
        name: "",
        amount: 1,
        unit: "dose",
        dailyGoal: 1,
        timings: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log supplement",
        variant: "destructive",
      });
    },
  });

  const updateSupplementMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/supplement-logs/${id}`, { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'supplement-logs'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update supplement",
        variant: "destructive",
      });
    },
  });

  const logWaterMutation = useMutation({
    mutationFn: async (milliliters: number) => {
      return apiRequest('POST', `/api/users/${user?.id}/water-logs`, { 
        date: today, 
        milliliters 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'water-logs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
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

  const totalCaloriesToday = foodLogs.reduce((sum, log) => sum + (log.calories || 0), 0);
  const calorieGoal = healthMetrics?.dailyCalorieGoal || 2000;
  const caloriePercentage = Math.round((totalCaloriesToday / calorieGoal) * 100);

  const totalWaterToday = waterLog?.milliliters || 0;
  const waterGoal = 2000;
  const waterPercentage = Math.round((totalWaterToday / waterGoal) * 100);

  const totalStepsToday = stepsLog?.steps || 0;
  const stepsGoal = 10000;
  const stepsPercentage = Math.round((totalStepsToday / stepsGoal) * 100);

  const logStepsMutation = useMutation({
    mutationFn: async (steps: number) => {
      return apiRequest('POST', `/api/users/${user?.id}/steps-logs`, { 
        date: today, 
        steps 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'steps-logs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
      toast({
        title: "Success",
        description: `Logged ${stepsAmount.toLocaleString()} steps`,
      });
      setIsStepsDialogOpen(false);
      setStepsAmount(1000);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log steps",
        variant: "destructive",
      });
    },
  });

  const handleCreateFoodLog = () => {
    if (!newFoodLog.name || newFoodLog.calories <= 0) {
      toast({
        title: "Missing information",
        description: "Please enter a food name and calories",
        variant: "destructive",
      });
      return;
    }
    createFoodLogMutation.mutate(newFoodLog);
  };

  const handleCreateSupplement = () => {
    if (!newSupplement.name) {
      toast({
        title: "Missing information",
        description: "Please enter a supplement name",
        variant: "destructive",
      });
      return;
    }
    createSupplementLogMutation.mutate(newSupplement);
  };

  const handleLogSupplement = (supplement: SupplementLog) => {
    const newAmount = Math.min(supplement.amount + 1, supplement.dailyGoal);
    updateSupplementMutation.mutate({ id: supplement.id, amount: newAmount });
  };

  const handleLogWater = () => {
    const newTotal = totalWaterToday + waterAmount;
    logWaterMutation.mutate(newTotal);
  };

  const handleLogSteps = () => {
    const newTotal = totalStepsToday + stepsAmount;
    logStepsMutation.mutate(newTotal);
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setScannerMode('none');
    
    toast({
      title: "Scanning barcode...",
      description: "Looking up product information",
    });

    const product = await lookupBarcode(barcode);
    
    if (product) {
      setNewFoodLog({
        name: product.brands ? `${product.brands} ${product.name}` : product.name,
        calories: product.calories,
        protein: product.protein,
        carbs: product.carbs,
        fat: product.fat,
      });
      toast({
        title: "Product found!",
        description: `${product.name} - ${product.calories} cal`,
      });
    } else {
      toast({
        title: "Product not found",
        description: "Please enter nutrition information manually",
        variant: "destructive",
      });
    }
  };

  const handleOCRScanned = (ocrText: string) => {
    setScannerMode('none');
    
    const nutritionData = parseNutritionLabel(ocrText);
    
    if (nutritionData && (nutritionData.calories || nutritionData.protein)) {
      setNewFoodLog({
        name: nutritionData.name || "",
        calories: nutritionData.calories || 0,
        protein: nutritionData.protein || 0,
        carbs: nutritionData.carbs || 0,
        fat: nutritionData.fat || 0,
      });
      toast({
        title: "Label scanned!",
        description: "Please review and adjust the values if needed",
      });
    } else {
      toast({
        title: "Could not extract nutrition info",
        description: "Please enter the information manually",
        variant: "destructive",
      });
    }
  };

  const handleSchedulePlan = async (planId: string) => {
    setSelectedPlanId(planId);
    setScheduleDialogOpen(true);
  };

  const handleScheduleSubmit = async () => {
    if (!selectedPlanId) return;

    setIsScheduling(true);
    try {
      const response = await apiRequest("POST", "/api/ai/schedule-workout-plan", {
        planId: selectedPlanId,
        startDate,
        scheduleDays: selectedDays,
        timeSlot: {
          startTime
        }
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Scheduled Successfully!",
          description: `${data.eventsCreated} workout sessions added to your calendar`,
        });
        setScheduleDialogOpen(false);
      }
    } catch (error) {
      console.error("Error scheduling plan:", error);
      toast({
        title: "Schedule Failed",
        description: "Unable to schedule workout plan. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsScheduling(false);
    }
  };

  const toggleDay = (day: number) => {
    setSelectedDays(prev =>
      prev.includes(day)
        ? prev.filter(d => d !== day)
        : [...prev, day].sort()
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Track Progress</h1>
        <p className="text-muted-foreground mt-1">Log your daily nutrition and activity</p>
      </div>

      <Tabs defaultValue="food" className="space-y-4">
        <TabsList className="grid w-full max-w-3xl grid-cols-5">
          <TabsTrigger value="food" data-testid="tab-food">Food</TabsTrigger>
          <TabsTrigger value="supplements" data-testid="tab-supplements">Supplements</TabsTrigger>
          <TabsTrigger value="water" data-testid="tab-water">Water</TabsTrigger>
          <TabsTrigger value="steps" data-testid="tab-steps">Steps</TabsTrigger>
          <TabsTrigger value="ai-plans" data-testid="tab-ai-plans">
            <Sparkles className="h-4 w-4 mr-1" />
            AI Plans
          </TabsTrigger>
        </TabsList>

        <TabsContent value="food" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Today's Calories</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-mono font-medium text-2xl text-foreground">{totalCaloriesToday.toLocaleString()}</span> / {calorieGoal.toLocaleString()} cal
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="icon" onClick={() => setIsFoodDialogOpen(true)} data-testid="button-add-food">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Progress value={Math.min(caloriePercentage, 100)} className="h-3" />
          </Card>

          <div className="space-y-3">
            <h3 className="font-semibold">Today's Meals</h3>
            {foodLogs.length === 0 ? (
              <Card className="p-6">
                <p className="text-muted-foreground text-center">
                  No meals logged yet. Add your first meal!
                </p>
              </Card>
            ) : (
              foodLogs.map((log) => (
                <FoodLogEntry
                  key={log.id}
                  name={log.name}
                  calories={log.calories}
                  time={log.loggedAt ? format(new Date(log.loggedAt), 'h:mm a') : 'Just now'}
                  imageUrl={log.imageUrl || undefined}
                  macros={log.protein && log.carbs && log.fat ? {
                    protein: log.protein,
                    carbs: log.carbs,
                    fat: log.fat,
                  } : undefined}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="supplements" className="space-y-4">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setIsSupplementDialogOpen(true)} data-testid="button-add-supplement">
              <Plus className="h-4 w-4 mr-2" />
              Add Supplement
            </Button>
          </div>
          
          {supplementLogs.length === 0 ? (
            <Card className="p-6">
              <p className="text-muted-foreground text-center">
                No supplements tracked yet. Add your first supplement!
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {supplementLogs.map((supplement) => (
                <SupplementTracker
                  key={supplement.id}
                  name={supplement.name}
                  dailyGoal={supplement.dailyGoal}
                  unit={supplement.unit}
                  currentAmount={supplement.amount}
                  timings={supplement.timings || []}
                  onLog={() => handleLogSupplement(supplement)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="water" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Water Intake</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-mono font-medium text-2xl text-foreground">{totalWaterToday}</span> / {waterGoal} mL
                </p>
              </div>
              <Button onClick={() => setIsWaterDialogOpen(true)} data-testid="button-log-water">
                <Plus className="h-4 w-4 mr-2" />
                Log Water
              </Button>
            </div>
            <Progress value={Math.min(waterPercentage, 100)} className="h-3" />
          </Card>

          <div className="grid grid-cols-4 gap-3">
            {[250, 500, 750, 1000, 1250, 1500, 1750, 2000].map((amount) => (
              <div
                key={amount}
                className={`
                  aspect-square rounded-lg border-2 flex flex-col items-center justify-center
                  ${totalWaterToday >= amount
                    ? 'bg-chart-1/20 border-chart-1 text-chart-1' 
                    : 'border-muted text-muted-foreground'
                  }
                `}
              >
                <span className="text-xs font-mono">{amount}</span>
                <span className="text-[10px] text-muted-foreground">mL</span>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="steps" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Steps Today</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-mono font-medium text-2xl text-foreground">{totalStepsToday.toLocaleString()}</span> / {stepsGoal.toLocaleString()} steps
                </p>
              </div>
              <Button onClick={() => setIsStepsDialogOpen(true)} data-testid="button-log-steps">
                <Footprints className="h-4 w-4 mr-2" />
                Log Steps
              </Button>
            </div>
            <Progress value={Math.min(stepsPercentage, 100)} className="h-3" />
          </Card>

          <div className="grid grid-cols-5 gap-3">
            {[2000, 4000, 6000, 8000, 10000].map((milestone) => (
              <div
                key={milestone}
                className={`
                  aspect-square rounded-lg border-2 flex flex-col items-center justify-center
                  ${totalStepsToday >= milestone
                    ? 'bg-primary/20 border-primary text-primary' 
                    : 'border-muted text-muted-foreground'
                  }
                `}
              >
                <Footprints className="h-5 w-5 mb-1" />
                <span className="text-xs font-mono">{milestone / 1000}k</span>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="ai-plans" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-lg">Saved AI Workout Plans</h3>
              <p className="text-sm text-muted-foreground">Your personalized workout programs library</p>
            </div>
          </div>

          {isLoadingPlans ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">Loading your saved plans...</p>
            </Card>
          ) : !savedPlans?.plans || savedPlans.plans.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h4 className="font-semibold mb-2">No Saved Plans Yet</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Visit the AI Workout Generator to create your first personalized workout plan
              </p>
              <Button variant="outline" onClick={() => window.location.href = '/ai-workout'}>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate AI Workout
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {savedPlans.plans.map((plan) => {
                const weeklyPlan = plan.exercises as any[];
                return (
                  <Card key={plan.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{plan.title}</h4>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="default">{plan.difficulty}</Badge>
                          <Badge variant="outline">{plan.focus}</Badge>
                          <Badge variant="outline">
                            <Dumbbell className="h-3 w-3 mr-1" />
                            {weeklyPlan?.length || 0} days/week
                          </Badge>
                          <Badge variant="outline">
                            {plan.totalDuration} min
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {weeklyPlan && weeklyPlan.length > 0 && (
                      <Accordion type="single" collapsible className="w-full mb-4">
                        {weeklyPlan.slice(0, 3).map((day: any, idx: number) => (
                          <AccordionItem key={idx} value={`day-${idx}`}>
                            <AccordionTrigger className="hover:no-underline">
                              <div className="flex items-center gap-3 flex-1">
                                <div className="bg-teal-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-medium">
                                  {day.day || idx + 1}
                                </div>
                                <div className="flex-1 text-left">
                                  <div className="font-medium text-sm">{day.dayName || `Day ${day.day}`}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {day.exercises?.length || 0} exercises • {day.duration} min
                                  </div>
                                </div>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-3 pt-3">
                              {day.exercises?.slice(0, 3).map((ex: any, i: number) => (
                                <div key={i} className="text-sm p-2 bg-muted/30 rounded">
                                  <div className="font-medium">{ex.name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {ex.sets} sets × {ex.reps} reps
                                  </div>
                                </div>
                              ))}
                              {day.exercises && day.exercises.length > 3 && (
                                <p className="text-xs text-muted-foreground text-center">
                                  +{day.exercises.length - 3} more exercises
                                </p>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleSchedulePlan(plan.id)}
                        className="flex-1"
                        data-testid={`button-schedule-${plan.id}`}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule to Calendar
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Workout Plan</DialogTitle>
            <DialogDescription>
              Choose when to schedule your workouts
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Select Training Days</Label>
              <div className="grid grid-cols-7 gap-2 mt-1.5">
                {[{v: 0, l: 'S'}, {v: 1, l: 'M'}, {v: 2, l: 'T'}, {v: 3, l: 'W'}, {v: 4, l: 'T'}, {v: 5, l: 'F'}, {v: 6, l: 'S'}].map(({ v, l }) => (
                  <Button
                    key={v}
                    type="button"
                    variant={selectedDays.includes(v) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(v)}
                    className="h-10"
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="start-time">Preferred Time</Label>
              <Input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <Button onClick={handleScheduleSubmit} disabled={isScheduling} className="w-full">
              {isScheduling ? 'Scheduling...' : 'Add to Calendar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isFoodDialogOpen} onOpenChange={setIsFoodDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Log Food</DialogTitle>
            <DialogDescription>
              Add a meal or snack to your daily log
            </DialogDescription>
          </DialogHeader>
          
          {scannerMode === 'none' ? (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-2 mb-4">
                <Button
                  variant="outline"
                  onClick={() => setScannerMode('barcode')}
                  className="w-full"
                  data-testid="button-scan-barcode"
                >
                  <Barcode className="w-4 h-4 mr-2" />
                  Scan Barcode
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setScannerMode('ocr')}
                  className="w-full"
                  data-testid="button-scan-label"
                >
                  <ScanLine className="w-4 h-4 mr-2" />
                  Scan Label
                </Button>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="food-name">Food Name</Label>
                <Input
                  id="food-name"
                  placeholder="e.g., Grilled Chicken Salad"
                  value={newFoodLog.name}
                  onChange={(e) => setNewFoodLog({ ...newFoodLog, name: e.target.value })}
                  data-testid="input-food-name"
                />
              </div>
            <div className="space-y-2">
              <Label htmlFor="calories">Calories</Label>
              <Input
                id="calories"
                type="number"
                min="0"
                placeholder="0"
                value={newFoodLog.calories || ''}
                onChange={(e) => setNewFoodLog({ ...newFoodLog, calories: parseInt(e.target.value) || 0 })}
                data-testid="input-food-calories"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="protein">Protein (g)</Label>
                <Input
                  id="protein"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={newFoodLog.protein || ''}
                  onChange={(e) => setNewFoodLog({ ...newFoodLog, protein: parseInt(e.target.value) || 0 })}
                  data-testid="input-food-protein"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="carbs">Carbs (g)</Label>
                <Input
                  id="carbs"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={newFoodLog.carbs || ''}
                  onChange={(e) => setNewFoodLog({ ...newFoodLog, carbs: parseInt(e.target.value) || 0 })}
                  data-testid="input-food-carbs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fat">Fat (g)</Label>
                <Input
                  id="fat"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={newFoodLog.fat || ''}
                  onChange={(e) => setNewFoodLog({ ...newFoodLog, fat: parseInt(e.target.value) || 0 })}
                  data-testid="input-food-fat"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsFoodDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateFoodLog}
                disabled={createFoodLogMutation.isPending}
                data-testid="button-save-food"
              >
                {createFoodLogMutation.isPending ? 'Logging...' : 'Log Food'}
              </Button>
            </div>
          </div>
          ) : scannerMode === 'barcode' ? (
            <BarcodeScanner
              onScanSuccess={handleBarcodeScanned}
              onClose={() => setScannerMode('none')}
            />
          ) : (
            <NutritionLabelScanner
              onScanSuccess={handleOCRScanned}
              onClose={() => setScannerMode('none')}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isSupplementDialogOpen} onOpenChange={setIsSupplementDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Supplement</DialogTitle>
            <DialogDescription>
              Add a new supplement to track daily
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="supplement-name">Supplement Name</Label>
              <div className="flex gap-2">
                <Input
                  id="supplement-name"
                  placeholder="e.g., Vitamin D"
                  value={newSupplement.name}
                  onChange={(e) => setNewSupplement({ ...newSupplement, name: e.target.value })}
                  data-testid="input-supplement-name"
                  className="flex-1"
                />
                <VoiceInput
                  onTranscript={(text) => setNewSupplement({ ...newSupplement, name: text })}
                  testId="voice-input-supplement-name"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="supplement-amount">Amount</Label>
                <Input
                  id="supplement-amount"
                  type="number"
                  min="1"
                  value={newSupplement.amount}
                  onChange={(e) => setNewSupplement({ ...newSupplement, amount: parseInt(e.target.value) || 1 })}
                  data-testid="input-supplement-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplement-unit">Unit</Label>
                <Input
                  id="supplement-unit"
                  placeholder="dose, g, mg"
                  value={newSupplement.unit}
                  onChange={(e) => setNewSupplement({ ...newSupplement, unit: e.target.value })}
                  data-testid="input-supplement-unit"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplement-goal">Daily Goal</Label>
                <Input
                  id="supplement-goal"
                  type="number"
                  min="1"
                  value={newSupplement.dailyGoal}
                  onChange={(e) => setNewSupplement({ ...newSupplement, dailyGoal: parseInt(e.target.value) || 1 })}
                  data-testid="input-supplement-goal"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplement-timings">Timings (comma-separated)</Label>
              <Input
                id="supplement-timings"
                placeholder="e.g., Morning, Evening"
                value={newSupplement.timings}
                onChange={(e) => setNewSupplement({ ...newSupplement, timings: e.target.value })}
                data-testid="input-supplement-timings"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsSupplementDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateSupplement}
                disabled={createSupplementLogMutation.isPending}
                data-testid="button-save-supplement"
              >
                {createSupplementLogMutation.isPending ? 'Adding...' : 'Add Supplement'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
                data-testid="button-save-water-log"
              >
                {logWaterMutation.isPending ? 'Logging...' : 'Log Water'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isStepsDialogOpen} onOpenChange={setIsStepsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Steps</DialogTitle>
            <DialogDescription>
              How many steps have you taken today?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="steps-amount">Number of Steps</Label>
              <Input
                id="steps-amount"
                type="number"
                min="100"
                max="50000"
                step="100"
                value={stepsAmount}
                onChange={(e) => setStepsAmount(parseInt(e.target.value) || 1000)}
                data-testid="input-steps-amount"
              />
              <p className="text-xs text-muted-foreground">
                Goal: {stepsGoal.toLocaleString()} steps per day
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsStepsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleLogSteps}
                disabled={logStepsMutation.isPending}
                data-testid="button-save-steps-log"
              >
                {logStepsMutation.isPending ? 'Logging...' : 'Log Steps'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
