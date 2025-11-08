import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sparkles, Dumbbell, TrendingUp, Clock, Zap, Heart, Brain, Save, Calendar, Target, Flame } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { aiWorkoutProgramSchema, type AIWorkoutProgram } from "@shared/ai-schemas";

const equipmentOptions = [
  "Dumbbells", "Barbell", "Resistance Bands", "Pull-up Bar", 
  "Kettlebells", "TRX/Suspension", "Bench", "Squat Rack",
  "Bodyweight Only", "Full Gym Access"
];

const focusAreaOptions = [
  "Chest", "Back", "Shoulders", "Arms", "Legs", 
  "Core", "Cardio", "Mobility", "Power"
];

export default function AIWorkoutGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [goals, setGoals] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [availableEquipment, setAvailableEquipment] = useState<string[]>(["Bodyweight Only"]);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [restrictions, setRestrictions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedProgram, setGeneratedProgram] = useState<AIWorkoutProgram | null>(null);
  const [metadata, setMetadata] = useState<{ avgRecovery: number | null; avgHRV: number | null; recentWorkoutCount: number } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]); // Mon, Wed, Fri
  const [startTime, setStartTime] = useState("09:00");

  const toggleEquipment = (equipment: string) => {
    setAvailableEquipment(prev =>
      prev.includes(equipment)
        ? prev.filter(e => e !== equipment)
        : [...prev, equipment]
    );
  };

  const toggleFocusArea = (area: string) => {
    setFocusAreas(prev =>
      prev.includes(area)
        ? prev.filter(a => a !== area)
        : [...prev, area]
    );
  };

  const handleGenerate = async () => {
    if (!goals.trim()) {
      toast({
        title: "Goals required",
        description: "Please describe your fitness goals",
        variant: "destructive"
      });
      return;
    }

    if (availableEquipment.length === 0) {
      toast({
        title: "Equipment required",
        description: "Please select at least one equipment option",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedProgram(null);
    setSavedPlanId(null);

    try {
      const response = await apiRequest("POST", "/api/ai/generate-workout", {
        goals,
        experienceLevel,
        availableEquipment,
        daysPerWeek,
        focusAreas: focusAreas.length > 0 ? focusAreas : undefined,
        restrictions: restrictions.trim() || undefined
      });

      const data = await response.json();
      
      if (data.success) {
        const validatedProgram = aiWorkoutProgramSchema.parse(data.program);
        setGeneratedProgram(validatedProgram);
        setMetadata(data.metadata);
        toast({
          title: "Program Generated!",
          description: "Your personalized workout program is ready",
        });
      } else {
        throw new Error("Failed to generate program");
      }
    } catch (error) {
      console.error("Error generating workout:", error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate workout program. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedProgram) return;

    setIsSaving(true);
    try {
      const response = await apiRequest("POST", "/api/ai/save-workout-plan", {
        program: generatedProgram
      });

      const data = await response.json();
      
      if (data.success) {
        setSavedPlanId(data.planId);
        toast({
          title: "Plan Saved!",
          description: "Your workout plan has been saved",
        });
      }
    } catch (error) {
      console.error("Error saving plan:", error);
      toast({
        title: "Save Failed",
        description: "Unable to save workout plan. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSchedule = async () => {
    if (!savedPlanId) {
      toast({
        title: "Save Required",
        description: "Please save the plan first before scheduling",
        variant: "destructive"
      });
      return;
    }

    if (selectedDays.length === 0) {
      toast({
        title: "Select Training Days",
        description: "Please select at least one training day",
        variant: "destructive"
      });
      return;
    }

    setIsScheduling(true);
    try {
      const response = await apiRequest("POST", "/api/ai/schedule-workout-plan", {
        planId: savedPlanId,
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
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-teal-500" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold break-words" data-testid="heading-ai-workout-generator">
              AI Workout Generator
            </h1>
          </div>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base" data-testid="text-subtitle">
            Personalized programs powered by your recovery data
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration Form */}
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Brain className="h-5 w-5 text-teal-500" />
              Program Configuration
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="goals">Fitness Goals *</Label>
              <Textarea
                id="goals"
                data-testid="input-goals"
                placeholder="E.g., Build muscle, lose fat, improve athletic performance, train for marathon..."
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="mt-1.5"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="experience">Experience Level</Label>
              <Select value={experienceLevel} onValueChange={(value: any) => setExperienceLevel(value)}>
                <SelectTrigger className="mt-1.5" data-testid="select-experience">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner (0-1 year)</SelectItem>
                  <SelectItem value="intermediate">Intermediate (1-3 years)</SelectItem>
                  <SelectItem value="advanced">Advanced (3+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="days">Training Days per Week</Label>
              <Select value={daysPerWeek.toString()} onValueChange={(value) => setDaysPerWeek(parseInt(value))}>
                <SelectTrigger className="mt-1.5" data-testid="select-days">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7].map(day => (
                    <SelectItem key={day} value={day.toString()}>{day} {day === 1 ? 'day' : 'days'}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Available Equipment</Label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                {equipmentOptions.map(equipment => (
                  <div key={equipment} className="flex items-center space-x-2">
                    <Checkbox
                      id={`equipment-${equipment}`}
                      checked={availableEquipment.includes(equipment)}
                      onCheckedChange={() => toggleEquipment(equipment)}
                      data-testid={`checkbox-equipment-${equipment.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <label
                      htmlFor={`equipment-${equipment}`}
                      className="text-sm cursor-pointer"
                    >
                      {equipment}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Focus Areas (Optional)</Label>
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {focusAreaOptions.map(area => (
                  <div key={area} className="flex items-center space-x-2">
                    <Checkbox
                      id={`focus-${area}`}
                      checked={focusAreas.includes(area)}
                      onCheckedChange={() => toggleFocusArea(area)}
                      data-testid={`checkbox-focus-${area.toLowerCase()}`}
                    />
                    <label
                      htmlFor={`focus-${area}`}
                      className="text-sm cursor-pointer"
                    >
                      {area}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="restrictions">Injuries/Restrictions (Optional)</Label>
              <Textarea
                id="restrictions"
                data-testid="input-restrictions"
                placeholder="Any injuries, limitations, or exercises to avoid..."
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                className="mt-1.5"
                rows={2}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full"
              size="lg"
              data-testid="button-generate"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                  Generating Program...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Workout Program
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Generated Program Display */}
        <div className="space-y-4">
          {isGenerating && (
            <Card className="p-6">
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <Skeleton className="h-32 w-full" />
            </Card>
          )}

          {generatedProgram && metadata && (
            <>
              {/* Program Overview */}
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{generatedProgram.title}</h3>
                    {generatedProgram.description && (
                      <p className="text-sm text-muted-foreground mt-1">{generatedProgram.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="default">{generatedProgram.difficulty}</Badge>
                      <Badge variant="outline">{generatedProgram.focus}</Badge>
                      <Badge variant="outline">{generatedProgram.daysPerWeek} days/week</Badge>
                      {generatedProgram.durationWeeks && (
                        <Badge variant="outline">{generatedProgram.durationWeeks} weeks</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Dumbbell className="h-4 w-4 text-teal-500" />
                    <div>
                      <div className="text-sm font-medium">{generatedProgram.weeklyPlan?.length || 0} Workout Days</div>
                      <div className="text-xs text-muted-foreground">Per week</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-red-500" />
                    <div>
                      <div className="text-sm font-medium">{metadata.avgRecovery ? `${metadata.avgRecovery.toFixed(0)}%` : 'N/A'}</div>
                      <div className="text-xs text-muted-foreground">Avg Recovery</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  <Button 
                    onClick={handleSave} 
                    disabled={isSaving || savedPlanId !== null}
                    className="flex-1"
                    data-testid="button-save-plan"
                  >
                    {isSaving ? (
                      <>
                        <Save className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : savedPlanId ? (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Saved ✓
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Plan
                      </>
                    )}
                  </Button>
                  <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        disabled={!savedPlanId}
                        data-testid="button-schedule-plan"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule
                      </Button>
                    </DialogTrigger>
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
                        <Button onClick={handleSchedule} disabled={isScheduling} className="w-full">
                          {isScheduling ? 'Scheduling...' : 'Add to Calendar'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </Card>

              {/* Weekly Plan Accordion */}
              {generatedProgram.weeklyPlan && generatedProgram.weeklyPlan.length > 0 && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-teal-500" />
                    Weekly Training Plan
                  </h4>
                  <Accordion type="single" collapsible className="w-full">
                    {generatedProgram.weeklyPlan.map((day: any, dayIndex: number) => (
                      <AccordionItem key={dayIndex} value={`day-${dayIndex}`}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="bg-teal-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                              {day.day || dayIndex + 1}
                            </div>
                            <div className="flex-1 text-left">
                              <div className="font-medium">{day.dayName || `Day ${day.day}`}</div>
                              <div className="text-xs text-muted-foreground">
                                {day.duration} min • {day.exercises?.length || 0} exercises
                              </div>
                            </div>
                            <Badge variant="outline">{day.focus}</Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-4">
                          {/* Warm-up */}
                          {day.warmup && day.warmup.length > 0 && (
                            <div>
                              <h5 className="text-sm font-semibold mb-2 flex items-center gap-2">
                                <Flame className="h-4 w-4 text-orange-500" />
                                Warm-up
                              </h5>
                              <div className="space-y-2">
                                {day.warmup.map((wu: any, i: number) => (
                                  <div key={i} className="text-sm p-2 bg-muted/30 rounded">
                                    <div className="font-medium">{wu.exercise}</div>
                                    <div className="text-xs text-muted-foreground">{wu.duration} - {wu.notes}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Main Exercises */}
                          <div>
                            <h5 className="text-sm font-semibold mb-2">Main Exercises</h5>
                            <div className="space-y-3">
                              {day.exercises?.map((ex: any, i: number) => (
                                <div key={i} className="p-3 bg-muted/30 rounded-lg">
                                  <div className="flex items-start gap-2">
                                    <div className="bg-teal-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium flex-shrink-0">
                                      {i + 1}
                                    </div>
                                    <div className="flex-1">
                                      <div className="font-medium">{ex.name}</div>
                                      <div className="text-sm text-muted-foreground mt-1">
                                        {ex.sets} sets × {ex.reps} reps{ex.rest && ` • Rest: ${ex.rest}`}
                                      </div>
                                      {ex.equipment && (
                                        <div className="text-xs text-muted-foreground mt-1">
                                          Equipment: {ex.equipment}
                                        </div>
                                      )}
                                      {ex.notes && (
                                        <div className="text-xs text-muted-foreground mt-1 italic">
                                          💡 {ex.notes}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Cool-down */}
                          {day.cooldown && day.cooldown.length > 0 && (
                            <div>
                              <h5 className="text-sm font-semibold mb-2">Cool-down</h5>
                              <div className="space-y-2">
                                {day.cooldown.map((cd: any, i: number) => (
                                  <div key={i} className="text-sm p-2 bg-muted/30 rounded">
                                    <div className="font-medium">{cd.exercise}</div>
                                    <div className="text-xs text-muted-foreground">{cd.duration} - {cd.notes}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </Card>
              )}

              {/* Additional Guidance */}
              <div className="grid gap-4 md:grid-cols-2">
                {generatedProgram.recoveryGuidance && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                      <Zap className="h-4 w-4 text-teal-500" />
                      Recovery Guidance
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {generatedProgram.recoveryGuidance}
                    </p>
                  </Card>
                )}

                {generatedProgram.nutritionGuidance && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                      <Heart className="h-4 w-4 text-red-500" />
                      Nutrition Tips
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {generatedProgram.nutritionGuidance}
                    </p>
                  </Card>
                )}
              </div>

              {generatedProgram.progressionPlan && (
                <Card className="p-4">
                  <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                    <TrendingUp className="h-4 w-4 text-teal-500" />
                    Progression Plan
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {generatedProgram.progressionPlan}
                  </p>
                </Card>
              )}
            </>
          )}

          {!generatedProgram && !isGenerating && (
            <Card className="p-12 text-center">
              <Sparkles className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Program Generated Yet</h3>
              <p className="text-sm text-muted-foreground">
                Fill out the form and click Generate to create your personalized workout program
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
