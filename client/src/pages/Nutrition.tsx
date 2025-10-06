import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ChefHat, ShoppingCart, RefreshCw } from "lucide-react";

export default function Nutrition() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Nutrition Plan</h1>
          <p className="text-muted-foreground mt-1">AI-powered personalized meal planning</p>
        </div>
        <Button data-testid="button-generate-plan">
          <Sparkles className="h-4 w-4 mr-2" />
          Generate New Plan
        </Button>
      </div>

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
              <Badge variant="secondary">2,000 cal/day target</Badge>
              <Badge variant="secondary">High protein focus</Badge>
              <Badge variant="secondary">Budget-friendly</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Today's Meals</h2>
          <Button variant="ghost" size="sm" data-testid="button-refresh-meals">
            <RefreshCw className="h-4 w-4 mr-1" />
            Shuffle
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6 hover-elevate">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="mb-2">Breakfast</Badge>
                  <h3 className="font-semibold">Oatmeal with Berries & Almonds</h3>
                </div>
                <ChefHat className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Steel-cut oats topped with fresh blueberries, sliced almonds, and a drizzle of honey
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono">350 cal</Badge>
                <Badge variant="outline">P: 12g</Badge>
                <Badge variant="outline">C: 58g</Badge>
                <Badge variant="outline">F: 9g</Badge>
              </div>
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">Estimated cost: $2.50</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="mb-2">Lunch</Badge>
                  <h3 className="font-semibold">Grilled Chicken Quinoa Bowl</h3>
                </div>
                <ChefHat className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Seasoned chicken breast over quinoa with roasted vegetables and tahini dressing
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono">520 cal</Badge>
                <Badge variant="outline">P: 45g</Badge>
                <Badge variant="outline">C: 48g</Badge>
                <Badge variant="outline">F: 15g</Badge>
              </div>
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">Estimated cost: $4.75</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="mb-2">Snack</Badge>
                  <h3 className="font-semibold">Greek Yogurt & Fruit</h3>
                </div>
                <ChefHat className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Low-fat Greek yogurt with mixed berries and a sprinkle of granola
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono">180 cal</Badge>
                <Badge variant="outline">P: 15g</Badge>
                <Badge variant="outline">C: 22g</Badge>
                <Badge variant="outline">F: 3g</Badge>
              </div>
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">Estimated cost: $1.80</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="mb-2">Dinner</Badge>
                  <h3 className="font-semibold">Baked Salmon with Sweet Potato</h3>
                </div>
                <ChefHat className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Herb-crusted salmon fillet with roasted sweet potato and steamed broccoli
              </p>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline" className="font-mono">580 cal</Badge>
                <Badge variant="outline">P: 42g</Badge>
                <Badge variant="outline">C: 45g</Badge>
                <Badge variant="outline">F: 22g</Badge>
              </div>
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">Estimated cost: $6.50</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-4">
          <ShoppingCart className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold mb-2">Shopping List</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Based on this week's meal plan. Total estimated cost: $95.50
            </p>
            <Button variant="outline" data-testid="button-view-shopping-list">
              View Full List
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
