import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Dumbbell, TrendingUp, Clock, Zap, Heart, Brain } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [generatedProgram, setGeneratedProgram] = useState<any>(null);
  const [metadata, setMetadata] = useState<any>(null);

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
        setGeneratedProgram(data.program);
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
                  <div>
                    <h3 className="font-semibold text-lg">{generatedProgram.title}</h3>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="default">{generatedProgram.difficulty}</Badge>
                      <Badge variant="outline">{generatedProgram.focus}</Badge>
                    </div>
                  </div>
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="text-center">
                    <Dumbbell className="h-5 w-5 mx-auto mb-1 text-teal-500" />
                    <div className="text-sm font-medium">{generatedProgram.exercises?.length || 0}</div>
                    <div className="text-xs text-muted-foreground">Exercises</div>
                  </div>
                  <div className="text-center">
                    <Clock className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                    <div className="text-sm font-medium">{generatedProgram.totalDuration} min</div>
                    <div className="text-xs text-muted-foreground">Duration</div>
                  </div>
                  <div className="text-center">
                    <Heart className="h-5 w-5 mx-auto mb-1 text-red-500" />
                    <div className="text-sm font-medium">{metadata.avgRecovery ? `${metadata.avgRecovery.toFixed(0)}%` : 'N/A'}</div>
                    <div className="text-xs text-muted-foreground">Avg Recovery</div>
                  </div>
                </div>
              </Card>

              {/* Exercises List */}
              {generatedProgram.exercises && generatedProgram.exercises.length > 0 && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-4">Exercises</h4>
                  <div className="space-y-3">
                    {generatedProgram.exercises.map((exercise: any, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium flex-shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{exercise.name}</div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {exercise.sets} sets × {exercise.reps} reps | Rest: {exercise.rest}s
                          </div>
                          {exercise.notes && (
                            <div className="text-xs text-muted-foreground mt-1 italic">
                              {exercise.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Recovery Guidance */}
              {generatedProgram.recoveryGuidance && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-teal-500" />
                    Recovery Guidance
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {generatedProgram.recoveryGuidance}
                  </p>
                </Card>
              )}

              {/* Progression Plan */}
              {generatedProgram.progressionPlan && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-teal-500" />
                    Progression Plan
                  </h4>
                  <p className="text-sm text-muted-foreground">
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
