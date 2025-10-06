import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Check } from "lucide-react";
import { useState } from "react";

interface SupplementTrackerProps {
  name: string;
  dailyGoal: number;
  unit: string;
  currentAmount?: number;
  timings?: string[];
  color?: string;
  onLog?: () => void;
}

export function SupplementTracker({ 
  name, 
  dailyGoal, 
  unit, 
  currentAmount: initialAmount = 0,
  timings = [],
  color = "primary",
  onLog
}: SupplementTrackerProps) {
  const [internalAmount, setInternalAmount] = useState(initialAmount);
  
  const currentAmount = onLog ? initialAmount : internalAmount;
  const progress = (currentAmount / dailyGoal) * 100;

  const handleLog = () => {
    if (onLog) {
      onLog();
    } else {
      setInternalAmount(prev => Math.min(prev + 1, dailyGoal));
      console.log(`Logged ${name}:`, currentAmount + 1);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold">{name}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              <span className="font-mono font-medium">{currentAmount}</span> / {dailyGoal} {unit}
            </p>
          </div>
          <Button 
            size="icon" 
            variant={currentAmount >= dailyGoal ? "secondary" : "default"}
            onClick={handleLog}
            disabled={currentAmount >= dailyGoal}
            data-testid={`button-log-${name.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {currentAmount >= dailyGoal ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>
        
        <Progress value={progress} className="h-2" />
        
        {timings.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {timings.map((time, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                {time}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
