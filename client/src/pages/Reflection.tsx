import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { useState } from "react";

export default function Reflection() {
  const [reflection, setReflection] = useState("");

  const handleSave = () => {
    console.log("Saved reflection:", reflection);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Weekly Reflection</h1>
        <p className="text-muted-foreground mt-1">Take time to review your progress and insights</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold">Week of October 6, 2025</span>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">What went well this week?</h3>
            <Textarea 
              placeholder="Reflect on your achievements and positive moments..."
              className="min-h-[100px]"
              data-testid="textarea-went-well"
            />
          </div>

          <div>
            <h3 className="font-semibold mb-2">What challenges did you face?</h3>
            <Textarea 
              placeholder="Consider obstacles and areas for improvement..."
              className="min-h-[100px]"
              data-testid="textarea-challenges"
            />
          </div>

          <div>
            <h3 className="font-semibold mb-2">What did you learn about yourself?</h3>
            <Textarea 
              placeholder="Insights about your habits, preferences, and growth..."
              className="min-h-[100px]"
              data-testid="textarea-learnings"
            />
          </div>

          <div>
            <h3 className="font-semibold mb-2">Goals for next week</h3>
            <Textarea 
              placeholder="Set intentions and specific goals..."
              className="min-h-[100px]"
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              data-testid="textarea-goals"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" data-testid="button-save-draft">
              Save Draft
            </Button>
            <Button onClick={handleSave} data-testid="button-complete-reflection">
              Complete Reflection
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Previous Reflections</h3>
        <div className="space-y-3">
          {[
            { week: "September 29", completed: true },
            { week: "September 22", completed: true },
            { week: "September 15", completed: true },
          ].map((item) => (
            <div
              key={item.week}
              className="p-4 rounded-lg border hover-elevate cursor-pointer"
              data-testid={`reflection-${item.week.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">Week of {item.week}</span>
                <Button variant="ghost" size="sm">View</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
