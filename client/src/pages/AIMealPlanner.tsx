import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, UtensilsCrossed, TrendingUp, ShoppingCart, Leaf, Apple, Plus, History, Trash2, Edit2, Clock, ChefHat, Users, Award, Timer } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { aiMealPlanSchema, type AIMealPlan, type AIMeal } from "@shared/ai-schemas";

const commonAllergies = [
  "Peanuts", "Tree Nuts", "Dairy", "Eggs", "Soy", 
  "Gluten", "Shellfish", "Fish", "Sesame"
];

export default function AIMealPlanner() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [goals, setGoals] = useState("");
  const [dietaryPreference, setDietaryPreference] = useState<"omnivore" | "vegetarian" | "vegan" | "pescatarian" | "keto" | "paleo">("omnivore");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [daysToGenerate, setDaysToGenerate] = useState(7);
  const [calorieTarget, setCalorieTarget] = useState("");
  const [customMacros, setCustomMacros] = useState(false);
  const [protein, setProtein] = useState(30);
  const [carbs, setCarbs] = useState(40);
  const [fats, setFats] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<AIMealPlan | null>(null);
  const [metadata, setMetadata] = useState<{ targetCalories: number; dietaryPreference: string; generatedAt: string } | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<AIMeal | null>(null);
  const [mealDetailOpen, setMealDetailOpen] = useState(false);

  const toggleAllergy = (allergy: string) => {
    setAllergies(prev =>
      prev.includes(allergy)
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    );
  };

  const handleGenerate = async () => {
    if (!goals.trim()) {
      toast({
        title: "Goals required",
        description: "Please describe your nutrition goals",
        variant: "destructive"
      });
      return;
    }

    if (customMacros && (protein + carbs + fats !== 100)) {
      toast({
        title: "Invalid Macros",
        description: "Protein, Carbs, and Fats must add up to 100%",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedPlan(null);

    try {
      const response = await apiRequest("POST", "/api/ai/generate-meal-plan", {
        goals,
        dietaryPreference,
        allergies: allergies.length > 0 ? allergies : undefined,
        mealsPerDay,
        daysToGenerate,
        calorieTarget: calorieTarget ? parseInt(calorieTarget) : undefined,
        macroSplit: customMacros ? { protein, carbs, fats } : undefined
      });

      const data = await response.json();
      
      if (data.success) {
        const validatedPlan = aiMealPlanSchema.parse(data.mealPlan);
        setGeneratedPlan(validatedPlan);
        setMetadata(data.metadata);
        
        // Invalidate meal plans query to show newly saved plan in history
        queryClient.invalidateQueries({ queryKey: ["/api/ai/meal-plans"] });
        
        toast({
          title: "Meal Plan Generated!",
          description: "Your personalized meal plan is ready and saved to history",
        });
      } else {
        throw new Error("Failed to generate meal plan");
      }
    } catch (error) {
      console.error("Error generating meal plan:", error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate meal plan. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const logMealMutation = useMutation({
    mutationFn: async (meal: any) => {
      if (!user?.id) {
        throw new Error("User not authenticated");
      }
      
      const todayDate = new Date().toISOString().split('T')[0];
      
      // Format ingredients - handle both old (string) and new (object) formats
      let servingDescription: string | undefined;
      if (meal.ingredients && meal.ingredients.length > 0) {
        servingDescription = meal.ingredients.map((ing: any) => {
          if (typeof ing === 'string') {
            return ing;
          } else if (ing.item && ing.amount) {
            return `${ing.amount} ${ing.item}`;
          }
          return String(ing);
        }).join(', ');
      }
      
      return await apiRequest("POST", `/api/users/${user.id}/food-logs`, {
        userId: user.id,
        name: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fats,
        date: todayDate,
        mealType: meal.type,
        servingDescription
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/food-logs`] });
      toast({
        title: "Logged to Nutrition!",
        description: "Meal saved to your nutrition tracker",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to log meal",
        description: error?.message || "Unable to save meal to nutrition tracker. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleLogMeal = (meal: any) => {
    if (!user?.id) {
      toast({
        title: "Not authenticated",
        description: "Please log in to save meals to your nutrition tracker",
        variant: "destructive"
      });
      return;
    }
    logMealMutation.mutate(meal);
  };

  // Fetch saved meal plans
  const { data: savedPlans = [], isLoading: plansLoading } = useQuery<any[]>({
    queryKey: ["/api/ai/meal-plans"],
    enabled: !!user?.id,
  });

  // Delete meal plan mutation
  const deletePlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      return await apiRequest("DELETE", `/api/ai/meal-plans/${planId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/meal-plans"] });
      toast({
        title: "Plan deleted",
        description: "Meal plan has been removed",
      });
    },
  });

  // Rename meal plan mutation
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editingPlanName, setEditingPlanName] = useState("");

  const renamePlanMutation = useMutation({
    mutationFn: async ({ planId, planName }: { planId: string; planName: string }) => {
      return await apiRequest("PATCH", `/api/ai/meal-plans/${planId}/name`, { planName });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/meal-plans"] });
      setEditingPlanId(null);
      setEditingPlanName("");
      toast({
        title: "Plan renamed",
        description: "Meal plan name has been updated",
      });
    },
  });

  const startEditing = (plan: any) => {
    setEditingPlanId(plan.id);
    setEditingPlanName(plan.planName || plan.mealPlanData?.title || `${plan.daysToGenerate}-Day ${plan.dietaryPreference} Plan`);
  };

  const saveEdit = () => {
    if (editingPlanId && editingPlanName.trim()) {
      renamePlanMutation.mutate({ planId: editingPlanId, planName: editingPlanName.trim() });
    }
  };

  const cancelEdit = () => {
    setEditingPlanId(null);
    setEditingPlanName("");
  };

  // Open meal detail dialog
  const handleMealClick = (meal: any, dayName: string) => {
    setSelectedMeal({ ...meal, day: dayName });
    setMealDetailOpen(true);
  };

  // Load a previous plan
  const loadPlan = (plan: any) => {
    setGeneratedPlan(plan.mealPlanData);
    setMetadata(plan.metadata);
    setGoals(plan.goals);
    setDietaryPreference(plan.dietaryPreference);
    setAllergies(plan.allergies || []);
    setMealsPerDay(plan.mealsPerDay);
    setDaysToGenerate(plan.daysToGenerate);
    if (plan.calorieTarget) {
      setCalorieTarget(plan.calorieTarget.toString());
    }
    if (plan.macroSplit) {
      setCustomMacros(true);
      setProtein(plan.macroSplit.protein);
      setCarbs(plan.macroSplit.carbs);
      setFats(plan.macroSplit.fats);
    }
    toast({
      title: "Plan loaded",
      description: "Previous meal plan has been loaded",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-teal-500" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold break-words" data-testid="heading-ai-meal-planner">
              AI Meal Planner
            </h1>
          </div>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base" data-testid="text-subtitle">
            Personalized nutrition plans powered by AI
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" data-testid="button-view-history">
              <History className="h-4 w-4 mr-2" />
              History ({savedPlans.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Saved Meal Plans
              </DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-[60vh] pr-4">
              {plansLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : savedPlans.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No saved meal plans yet</p>
                  <p className="text-sm mt-1">Generate your first plan to see it here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedPlans.map((plan) => (
                    <Card key={plan.id} className="p-4 hover-elevate">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            {editingPlanId === plan.id ? (
                              <div className="flex gap-2">
                                <Input
                                  value={editingPlanName}
                                  onChange={(e) => setEditingPlanName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveEdit();
                                    if (e.key === 'Escape') cancelEdit();
                                  }}
                                  className="h-8"
                                  autoFocus
                                  data-testid={`input-rename-plan-${plan.id}`}
                                />
                                <Button
                                  size="sm"
                                  onClick={saveEdit}
                                  disabled={!editingPlanName.trim() || renamePlanMutation.isPending}
                                  data-testid={`button-save-rename-${plan.id}`}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={cancelEdit}
                                  disabled={renamePlanMutation.isPending}
                                  data-testid={`button-cancel-rename-${plan.id}`}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <>
                                <h4 className="font-medium truncate">
                                  {plan.planName || plan.mealPlanData?.title || `${plan.daysToGenerate}-Day ${plan.dietaryPreference} Plan`}
                                </h4>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {plan.goals}
                                </p>
                              </>
                            )}
                          </div>
                          {editingPlanId !== plan.id && (
                            <div className="flex gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => loadPlan(plan)}
                                data-testid={`button-load-plan-${plan.id}`}
                              >
                                <UtensilsCrossed className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => startEditing(plan)}
                                data-testid={`button-edit-plan-${plan.id}`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deletePlanMutation.mutate(plan.id)}
                                disabled={deletePlanMutation.isPending}
                                data-testid={`button-delete-plan-${plan.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="outline">
                            {plan.mealsPerDay} meals/day
                          </Badge>
                          <Badge variant="outline">
                            {plan.daysToGenerate} days
                          </Badge>
                          <Badge variant="outline">
                            {plan.dietaryPreference}
                          </Badge>
                          {plan.calorieTarget && (
                            <Badge variant="outline">
                              {plan.calorieTarget} kcal
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(plan.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration Form */}
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5 text-teal-500" />
              Meal Plan Configuration
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="goals">Nutrition Goals *</Label>
              <Textarea
                id="goals"
                data-testid="input-goals"
                placeholder="E.g., Lose weight, gain muscle, maintain health, improve energy..."
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="mt-1.5"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="diet">Dietary Preference</Label>
              <Select value={dietaryPreference} onValueChange={(value: any) => setDietaryPreference(value)}>
                <SelectTrigger className="mt-1.5" data-testid="select-diet">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="omnivore">Omnivore</SelectItem>
                  <SelectItem value="vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="vegan">Vegan</SelectItem>
                  <SelectItem value="pescatarian">Pescatarian</SelectItem>
                  <SelectItem value="keto">Keto</SelectItem>
                  <SelectItem value="paleo">Paleo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="meals">Meals per Day</Label>
                <Select value={mealsPerDay.toString()} onValueChange={(value) => setMealsPerDay(parseInt(value))}>
                  <SelectTrigger className="mt-1.5" data-testid="select-meals">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map(meals => (
                      <SelectItem key={meals} value={meals.toString()}>{meals} meals</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="days">Days to Generate</Label>
                <Select value={daysToGenerate.toString()} onValueChange={(value) => setDaysToGenerate(parseInt(value))}>
                  <SelectTrigger className="mt-1.5" data-testid="select-days">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 3, 5, 7].map(days => (
                      <SelectItem key={days} value={days.toString()}>{days} days</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="calories">Daily Calorie Target (Optional)</Label>
              <Input
                id="calories"
                type="number"
                data-testid="input-calories"
                placeholder="e.g., 2000"
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Checkbox
                  id="custom-macros"
                  checked={customMacros}
                  onCheckedChange={(checked) => setCustomMacros(!!checked)}
                  data-testid="checkbox-custom-macros"
                />
                <Label htmlFor="custom-macros">Custom Macro Split</Label>
              </div>
              
              {customMacros && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div>
                    <Label htmlFor="protein" className="text-xs">Protein %</Label>
                    <Input
                      id="protein"
                      type="number"
                      value={protein}
                      onChange={(e) => setProtein(parseInt(e.target.value) || 0)}
                      className="mt-1"
                      data-testid="input-protein"
                    />
                  </div>
                  <div>
                    <Label htmlFor="carbs" className="text-xs">Carbs %</Label>
                    <Input
                      id="carbs"
                      type="number"
                      value={carbs}
                      onChange={(e) => setCarbs(parseInt(e.target.value) || 0)}
                      className="mt-1"
                      data-testid="input-carbs"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fats" className="text-xs">Fats %</Label>
                    <Input
                      id="fats"
                      type="number"
                      value={fats}
                      onChange={(e) => setFats(parseInt(e.target.value) || 0)}
                      className="mt-1"
                      data-testid="input-fats"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <Label>Allergies/Restrictions</Label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                {commonAllergies.map(allergy => (
                  <div key={allergy} className="flex items-center space-x-2">
                    <Checkbox
                      id={`allergy-${allergy}`}
                      checked={allergies.includes(allergy)}
                      onCheckedChange={() => toggleAllergy(allergy)}
                      data-testid={`checkbox-allergy-${allergy.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <label
                      htmlFor={`allergy-${allergy}`}
                      className="text-sm cursor-pointer"
                    >
                      {allergy}
                    </label>
                  </div>
                ))}
              </div>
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
                  Generating Meal Plan...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Meal Plan
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Generated Plan Display */}
        <div className="space-y-4">
          {isGenerating && (
            <Card className="p-6">
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <Skeleton className="h-48 w-full" />
            </Card>
          )}

          {generatedPlan && metadata && (
            <>
              {/* Plan Overview */}
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{generatedPlan.title}</h3>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="default">{daysToGenerate} Days</Badge>
                      <Badge variant="outline">{dietaryPreference}</Badge>
                    </div>
                  </div>
                  <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="text-center">
                    <Apple className="h-5 w-5 mx-auto mb-1 text-teal-500" />
                    <div className="text-sm font-medium">{generatedPlan.dailyCalories}</div>
                    <div className="text-xs text-muted-foreground">Calories/day</div>
                  </div>
                  <div className="text-center">
                    <TrendingUp className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                    <div className="text-sm font-medium">{generatedPlan.macros?.protein || 0}%</div>
                    <div className="text-xs text-muted-foreground">Protein</div>
                  </div>
                  <div className="text-center">
                    <Leaf className="h-5 w-5 mx-auto mb-1 text-green-500" />
                    <div className="text-sm font-medium">{mealsPerDay}</div>
                    <div className="text-xs text-muted-foreground">Meals/day</div>
                  </div>
                </div>
              </Card>

              {/* Daily Meal Plans */}
              {generatedPlan.days && generatedPlan.days.length > 0 && (
                <Card className="p-6">
                  <Tabs defaultValue={generatedPlan.days[0]?.day || "day1"}>
                    <TabsList className="grid grid-cols-4 md:grid-cols-7">
                      {generatedPlan.days.map((dayPlan: any, index: number) => (
                        <TabsTrigger key={index} value={dayPlan.day || `day${index + 1}`}>
                          {dayPlan.day?.substring(0, 3) || `D${index + 1}`}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {generatedPlan.days.map((dayPlan: any, dayIndex: number) => (
                      <TabsContent key={dayIndex} value={dayPlan.day || `day${dayIndex + 1}`} className="space-y-3">
                        {dayPlan.meals?.map((meal: any, mealIndex: number) => (
                          <div 
                            key={mealIndex} 
                            className="p-4 bg-muted/30 rounded-lg space-y-2 hover-elevate cursor-pointer transition-all"
                            onClick={() => handleMealClick(meal, dayPlan.day)}
                            data-testid={`card-meal-${dayIndex}-${mealIndex}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <Badge variant="outline" className="mb-1">{meal.type}</Badge>
                                <h4 className="font-medium">{meal.name}</h4>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right text-xs text-muted-foreground">
                                  {meal.calories} kcal
                                </div>
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLogMeal(meal);
                                  }}
                                  disabled={logMealMutation.isPending}
                                  data-testid={`button-log-meal-${dayIndex}-${mealIndex}`}
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Log
                                </Button>
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground grid grid-cols-3 gap-2">
                              <div>P: {meal.protein}g</div>
                              <div>C: {meal.carbs}g</div>
                              <div>F: {meal.fats}g</div>
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <ChefHat className="h-3 w-3" />
                              Click to view detailed recipe & cooking instructions
                            </div>
                          </div>
                        ))}
                      </TabsContent>
                    ))}
                  </Tabs>
                </Card>
              )}

              {/* Shopping List */}
              {generatedPlan.shoppingList && generatedPlan.shoppingList.length > 0 && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-teal-500" />
                    Shopping List
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {generatedPlan.shoppingList.map((item: string, index: number) => (
                      <div key={index} className="text-sm flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
                        {item}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Tips */}
              {generatedPlan.mealPrepTips && (
                <Card className="p-6">
                  <h4 className="font-semibold mb-2">Meal Prep Tips</h4>
                  <p className="text-sm text-muted-foreground">
                    {generatedPlan.mealPrepTips}
                  </p>
                </Card>
              )}
            </>
          )}

          {!generatedPlan && !isGenerating && (
            <Card className="p-12 text-center">
              <Sparkles className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Meal Plan Generated Yet</h3>
              <p className="text-sm text-muted-foreground">
                Fill out the form and click Generate to create your personalized meal plan
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Meal Detail Dialog */}
      <Dialog open={mealDetailOpen} onOpenChange={setMealDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-meal-detail">
          {selectedMeal && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <ChefHat className="h-6 w-6 text-teal-500" />
                  {selectedMeal.name}
                </DialogTitle>
                <div className="flex gap-2 mt-2">
                  <Badge variant="default">{selectedMeal.type}</Badge>
                  {selectedMeal.difficulty && (
                    <Badge 
                      variant={selectedMeal.difficulty === 'easy' ? 'default' : selectedMeal.difficulty === 'medium' ? 'outline' : 'secondary'}
                    >
                      {selectedMeal.difficulty}
                    </Badge>
                  )}
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Nutrition & Time Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="p-3">
                    <div className="text-center">
                      <Apple className="h-5 w-5 mx-auto mb-1 text-teal-500" />
                      <div className="text-sm font-medium">{selectedMeal.calories}</div>
                      <div className="text-xs text-muted-foreground">Calories</div>
                    </div>
                  </Card>
                  {selectedMeal.prepTime && (
                    <Card className="p-3">
                      <div className="text-center">
                        <Clock className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                        <div className="text-sm font-medium">{selectedMeal.prepTime} min</div>
                        <div className="text-xs text-muted-foreground">Prep Time</div>
                      </div>
                    </Card>
                  )}
                  {selectedMeal.cookTime && (
                    <Card className="p-3">
                      <div className="text-center">
                        <Timer className="h-5 w-5 mx-auto mb-1 text-orange-500" />
                        <div className="text-sm font-medium">{selectedMeal.cookTime} min</div>
                        <div className="text-xs text-muted-foreground">Cook Time</div>
                      </div>
                    </Card>
                  )}
                  {selectedMeal.servings && (
                    <Card className="p-3">
                      <div className="text-center">
                        <Users className="h-5 w-5 mx-auto mb-1 text-purple-500" />
                        <div className="text-sm font-medium">{selectedMeal.servings}</div>
                        <div className="text-xs text-muted-foreground">Servings</div>
                      </div>
                    </Card>
                  )}
                </div>

                {/* Macros */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-teal-500" />
                    Macronutrients
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-500">{selectedMeal.protein}g</div>
                      <div className="text-xs text-muted-foreground">Protein</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500">{selectedMeal.carbs}g</div>
                      <div className="text-xs text-muted-foreground">Carbs</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-amber-500">{selectedMeal.fats}g</div>
                      <div className="text-xs text-muted-foreground">Fats</div>
                    </div>
                  </div>
                </Card>

                {/* Ingredients */}
                {selectedMeal.ingredients && selectedMeal.ingredients.length > 0 && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-teal-500" />
                      Ingredients
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {selectedMeal.ingredients.map((ingredient: any, index: number) => (
                        <div key={index} className="flex items-start gap-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></div>
                          {typeof ingredient === 'string' ? (
                            <span>{ingredient}</span>
                          ) : (
                            <span>
                              <span className="font-medium">{ingredient.amount}</span> {ingredient.item}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Detailed Instructions */}
                {selectedMeal.detailedInstructions && selectedMeal.detailedInstructions.length > 0 && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <ChefHat className="h-4 w-4 text-teal-500" />
                      Cooking Instructions
                    </h4>
                    <ol className="space-y-3">
                      {selectedMeal.detailedInstructions.map((step: string, index: number) => (
                        <li key={index} className="flex gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <p className="text-sm flex-1 pt-0.5">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </Card>
                )}

                {/* Fallback to brief instructions if detailed not available */}
                {(!selectedMeal.detailedInstructions || selectedMeal.detailedInstructions.length === 0) && selectedMeal.instructions && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <ChefHat className="h-4 w-4 text-teal-500" />
                      Cooking Instructions
                    </h4>
                    <p className="text-sm text-muted-foreground">{selectedMeal.instructions}</p>
                  </Card>
                )}

                {/* Tips */}
                {selectedMeal.tips && (
                  <Card className="p-4 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Award className="h-4 w-4 text-amber-500" />
                      Pro Tips
                    </h4>
                    <p className="text-sm text-muted-foreground">{selectedMeal.tips}</p>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      handleLogMeal(selectedMeal);
                      setMealDetailOpen(false);
                    }}
                    disabled={logMealMutation.isPending}
                    data-testid="button-log-meal-detail"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Log to Nutrition Tracker
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setMealDetailOpen(false)}
                    data-testid="button-close-meal-detail"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
