import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FoodLogEntry } from "@/components/FoodLogEntry";
import { SupplementTracker } from "@/components/SupplementTracker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Camera } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Track() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Track Progress</h1>
        <p className="text-muted-foreground mt-1">Log your daily nutrition and supplements</p>
      </div>

      <Tabs defaultValue="food" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="food" data-testid="tab-food">Food</TabsTrigger>
          <TabsTrigger value="supplements" data-testid="tab-supplements">Supplements</TabsTrigger>
          <TabsTrigger value="water" data-testid="tab-water">Water</TabsTrigger>
        </TabsList>

        <TabsContent value="food" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Today's Calories</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-mono font-medium text-2xl text-foreground">1,847</span> / 2,000 cal
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="outline" data-testid="button-camera">
                  <Camera className="h-4 w-4" />
                </Button>
                <Button size="icon" data-testid="button-add-food">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Progress value={92} className="h-3" />
          </Card>

          <div className="space-y-3">
            <h3 className="font-semibold">Today's Meals</h3>
            <FoodLogEntry
              name="Oatmeal with Berries"
              calories={320}
              time="8:00 AM"
              macros={{ protein: 12, carbs: 54, fat: 8 }}
            />
            <FoodLogEntry
              name="Grilled Chicken Salad"
              calories={450}
              time="12:30 PM"
              macros={{ protein: 42, carbs: 35, fat: 15 }}
            />
            <FoodLogEntry
              name="Protein Shake"
              calories={280}
              time="3:00 PM"
              macros={{ protein: 30, carbs: 25, fat: 5 }}
            />
            <FoodLogEntry
              name="Baked Salmon"
              calories={580}
              time="7:15 PM"
              macros={{ protein: 42, carbs: 45, fat: 22 }}
            />
            <FoodLogEntry
              name="Apple"
              calories={95}
              time="9:00 PM"
              macros={{ protein: 0, carbs: 25, fat: 0 }}
            />
          </div>
        </TabsContent>

        <TabsContent value="supplements" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <SupplementTracker
              name="Creatine"
              dailyGoal={5}
              unit="g"
              currentAmount={3}
              timings={["Morning", "Post-workout"]}
            />
            <SupplementTracker
              name="Sea Moss"
              dailyGoal={2}
              unit="tbsp"
              currentAmount={1}
              timings={["Morning"]}
            />
            <SupplementTracker
              name="Shilajit"
              dailyGoal={1}
              unit="dose"
              currentAmount={1}
              timings={["Morning with warm water"]}
            />
            <SupplementTracker
              name="Vitamin D"
              dailyGoal={1}
              unit="dose"
              currentAmount={0}
              timings={["With breakfast"]}
            />
          </div>
        </TabsContent>

        <TabsContent value="water" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Water Intake</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-mono font-medium text-2xl text-foreground">6</span> / 8 cups
                </p>
              </div>
              <Button data-testid="button-log-water">
                <Plus className="h-4 w-4 mr-2" />
                Log Cup
              </Button>
            </div>
            <Progress value={75} className="h-3" />
          </Card>

          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((cup) => (
              <div
                key={cup}
                className={`
                  aspect-square rounded-lg border-2 flex items-center justify-center font-mono
                  ${cup <= 6 
                    ? 'bg-chart-1/20 border-chart-1 text-chart-1' 
                    : 'border-muted text-muted-foreground'
                  }
                `}
              >
                {cup}
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
