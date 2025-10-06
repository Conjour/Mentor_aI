import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ChefHat, ShoppingCart, RefreshCw } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { NutritionPlan, HealthMetrics } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface Meal {
  type: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
}

export default function Nutrition() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPlanIndex, setCurrentPlanIndex] = useState(0);
  const [showShoppingList, setShowShoppingList] = useState(false);

  const { data: plans, isLoading: plansLoading } = useQuery<NutritionPlan[]>({
    queryKey: [`/api/users/${user?.id}/nutrition-plans`],
    enabled: !!user,
  });

  const { data: healthMetrics } = useQuery<HealthMetrics>({
    queryKey: [`/api/users/${user?.id}/health-metrics`],
    enabled: !!user,
  });

  const generatePlanMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${user?.id}/nutrition-plans/generate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/nutrition-plans`] });
      setCurrentPlanIndex(0);
      toast({
        title: "Success",
        description: "New nutrition plan generated!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate nutrition plan. Please complete your profile first.",
        variant: "destructive",
      });
    },
  });

  const currentPlan = plans && plans.length > 0 ? plans[currentPlanIndex] : null;
  const meals = currentPlan?.meals as Meal[] | undefined;

  const handleShuffle = () => {
    if (plans && plans.length > 1) {
      setCurrentPlanIndex((prev) => (prev + 1) % plans.length);
      toast({
        title: "Shuffled",
        description: "Showing a different meal plan",
      });
    } else {
      toast({
        title: "No other plans",
        description: "Generate more plans to shuffle between them",
      });
    }
  };

  const generateShoppingList = () => {
    if (!meals) return [];
    
    const ingredients: { [key: string]: { amount: string; cost: number } } = {};
    
    meals.forEach((meal) => {
      const mealName = meal.name.toLowerCase();
      
      if (mealName.includes("oatmeal")) {
        ingredients["Steel-cut oats"] = { amount: "1 cup", cost: 0.75 };
        ingredients["Blueberries"] = { amount: "1/2 cup", cost: 1.00 };
        ingredients["Almonds"] = { amount: "1/4 cup", cost: 0.50 };
        ingredients["Honey"] = { amount: "1 tbsp", cost: 0.25 };
      }
      if (mealName.includes("chicken") && mealName.includes("quinoa")) {
        ingredients["Chicken breast"] = { amount: "6 oz", cost: 2.50 };
        ingredients["Quinoa"] = { amount: "1 cup", cost: 0.75 };
        ingredients["Mixed vegetables"] = { amount: "2 cups", cost: 1.00 };
        ingredients["Tahini"] = { amount: "2 tbsp", cost: 0.50 };
      }
      if (mealName.includes("yogurt")) {
        ingredients["Greek yogurt"] = { amount: "1 cup", cost: 1.20 };
        ingredients["Mixed berries"] = { amount: "1/2 cup", cost: 0.40 };
        ingredients["Granola"] = { amount: "2 tbsp", cost: 0.20 };
      }
      if (mealName.includes("salmon")) {
        ingredients["Salmon fillet"] = { amount: "6 oz", cost: 4.50 };
        ingredients["Sweet potato"] = { amount: "1 large", cost: 1.00 };
        ingredients["Broccoli"] = { amount: "1 cup", cost: 1.00 };
      }
    });

    return Object.entries(ingredients).map(([name, details]) => ({
      name,
      ...details,
    }));
  };

  const shoppingList = generateShoppingList();
  const totalShoppingCost = shoppingList.reduce((sum, item) => sum + item.cost, 0);

  if (plansLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-serif font-bold">Nutrition Plan</h1>
            <p className="text-muted-foreground mt-1">AI-powered personalized meal planning</p>
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Nutrition Plan</h1>
          <p className="text-muted-foreground mt-1">AI-powered personalized meal planning</p>
        </div>
        <Button 
          onClick={() => generatePlanMutation.mutate()}
          disabled={generatePlanMutation.isPending}
          data-testid="button-generate-plan"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          {generatePlanMutation.isPending ? "Generating..." : "Generate New Plan"}
        </Button>
      </div>

      {currentPlan ? (
        <>
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Your Personalized Plan</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Based on your health metrics, location, and budget, this plan is designed to help you achieve your goals while staying within your means.
                </p>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="secondary">
                    {currentPlan.totalCalories || healthMetrics?.dailyCalorieGoal || 2000} cal/day target
                  </Badge>
                  <Badge variant="secondary">
                    {healthMetrics?.proteinTarget || 150}g protein focus
                  </Badge>
                  <Badge variant="secondary">
                    ${((currentPlan.totalCost || 0) / 100).toFixed(2)}/day budget
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Today's Meals</h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleShuffle}
                data-testid="button-refresh-meals"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Shuffle
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {meals?.map((meal, index) => (
                <Card key={index} className="p-6 hover-elevate" data-testid={`card-meal-${index}`}>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge className="mb-2 capitalize">{meal.type}</Badge>
                        <h3 className="font-semibold">{meal.name}</h3>
                      </div>
                      <ChefHat className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {meal.description}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="outline" className="font-mono">{meal.calories} cal</Badge>
                      <Badge variant="outline">P: {meal.protein}g</Badge>
                      <Badge variant="outline">C: {meal.carbs}g</Badge>
                      <Badge variant="outline">F: {meal.fat}g</Badge>
                    </div>
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        Estimated cost: ${meal.cost.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <ShoppingCart className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Shopping List</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Based on today's meal plan. Total estimated cost: ${totalShoppingCost.toFixed(2)}
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowShoppingList(true)}
                  data-testid="button-view-shopping-list"
                >
                  View Full List
                </Button>
              </div>
            </div>
          </Card>
        </>
      ) : (
        <Card className="p-12 text-center">
          <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">No Nutrition Plan Yet</h3>
          <p className="text-muted-foreground mb-6">
            Generate your first AI-powered personalized meal plan to get started
          </p>
          <Button 
            onClick={() => generatePlanMutation.mutate()}
            disabled={generatePlanMutation.isPending}
            data-testid="button-generate-first-plan"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {generatePlanMutation.isPending ? "Generating..." : "Generate Nutrition Plan"}
          </Button>
        </Card>
      )}

      <Dialog open={showShoppingList} onOpenChange={setShowShoppingList}>
        <DialogContent data-testid="dialog-shopping-list">
          <DialogHeader>
            <DialogTitle>Shopping List</DialogTitle>
            <DialogDescription>
              Ingredients needed for today's meals
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {shoppingList.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg border"
                data-testid={`shopping-item-${index}`}
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.amount}</p>
                </div>
                <p className="font-mono text-sm">${item.cost.toFixed(2)}</p>
              </div>
            ))}
            <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="font-semibold">Total Cost</p>
              <p className="font-mono font-semibold">${totalShoppingCost.toFixed(2)}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
