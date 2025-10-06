import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Camera, MoreVertical } from "lucide-react";

interface FoodLogEntryProps {
  name: string;
  calories: number;
  time: string;
  imageUrl?: string;
  macros?: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export function FoodLogEntry({ name, calories, time, imageUrl, macros }: FoodLogEntryProps) {
  return (
    <Card className="p-4 hover-elevate">
      <div className="flex items-start gap-3">
        <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <Camera className="h-6 w-6 text-muted-foreground" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-medium">{name}</h4>
              <p className="text-sm text-muted-foreground">{time}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-food-options">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <Badge className="bg-chart-1 text-white font-mono">{calories} cal</Badge>
            {macros && (
              <>
                <Badge variant="outline" className="text-xs">P: {macros.protein}g</Badge>
                <Badge variant="outline" className="text-xs">C: {macros.carbs}g</Badge>
                <Badge variant="outline" className="text-xs">F: {macros.fat}g</Badge>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
