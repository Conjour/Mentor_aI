import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Trash2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type UserPreferences } from "@shared/schema";

interface PerformanceSet {
  setNumber: number;
  reps: number;
  weight: number;
}

interface PerformanceLogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseName: string;
  workoutPlanId: string;
  targetSets?: number;
  targetReps?: number;
  onLog: (performance: {
    workoutPlanId: string;
    exerciseName: string;
    date: string;
    sets: PerformanceSet[];
    difficultyRating: number;
    notes: string;
  }) => void;
}

export function PerformanceLogDialog({
  open,
  onOpenChange,
  exerciseName,
  workoutPlanId,
  targetSets = 3,
  targetReps = 10,
  onLog
}: PerformanceLogDialogProps) {
  const { user } = useAuth();
  const [sets, setSets] = useState<PerformanceSet[]>([
    { setNumber: 1, reps: targetReps, weight: 0 }
  ]);
  const [difficultyRating, setDifficultyRating] = useState([5]);
  const [notes, setNotes] = useState("");

  // Fetch user preferences for weight unit
  const { data: preferences } = useQuery<UserPreferences | null>({
    queryKey: ['/api/users', user?.id, 'preferences'],
    enabled: !!user?.id,
  });

  const weightUnit = preferences?.weightUnit || 'lbs';

  const addSet = () => {
    const lastSet = sets[sets.length - 1];
    setSets([...sets, {
      setNumber: sets.length + 1,
      reps: lastSet?.reps || targetReps,
      weight: lastSet?.weight || 0
    }]);
  };

  const removeSet = (index: number) => {
    setSets(sets.filter((_, i) => i !== index));
  };

  const updateSet = (index: number, field: 'reps' | 'weight', value: number) => {
    const newSets = [...sets];
    newSets[index][field] = value;
    setSets(newSets);
  };

  const handleLog = () => {
    onLog({
      workoutPlanId,
      exerciseName,
      date: new Date().toISOString().split('T')[0],
      sets,
      difficultyRating: difficultyRating[0],
      notes
    });
    
    // Reset form
    setSets([{ setNumber: 1, reps: targetReps, weight: 0 }]);
    setDifficultyRating([5]);
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-log-performance">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">Log Performance: {exerciseName}</DialogTitle>
          <DialogDescription data-testid="text-dialog-description">
            Record your sets, reps, and weight for this exercise
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Sets */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Sets</Label>
              <Button
                size="sm"
                variant="outline"
                onClick={addSet}
                data-testid="button-add-set"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Set
              </Button>
            </div>
            
            {sets.map((set, index) => (
              <div key={index} className="flex gap-3 items-center p-3 border rounded-md">
                <Badge variant="secondary" data-testid={`badge-set-${index + 1}`}>Set {index + 1}</Badge>
                
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Reps</Label>
                    <Input
                      type="number"
                      value={set.reps}
                      onChange={(e) => updateSet(index, 'reps', parseInt(e.target.value) || 0)}
                      min="0"
                      data-testid={`input-reps-${index}`}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Weight ({weightUnit})</Label>
                    <Input
                      type="number"
                      value={set.weight}
                      onChange={(e) => updateSet(index, 'weight', parseFloat(e.target.value) || 0)}
                      min="0"
                      step="2.5"
                      data-testid={`input-weight-${index}`}
                    />
                  </div>
                </div>

                {sets.length > 1 && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeSet(index)}
                    data-testid={`button-remove-set-${index}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Difficulty Rating */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Difficulty Rating</Label>
              <Badge variant="outline" data-testid="badge-difficulty-value">
                {difficultyRating[0]}/10
              </Badge>
            </div>
            <Slider
              value={difficultyRating}
              onValueChange={setDifficultyRating}
              min={1}
              max={10}
              step={1}
              data-testid="slider-difficulty"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Easy</span>
              <span>Moderate</span>
              <span>Hard</span>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did it feel? Any form cues or observations..."
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleLog}
              data-testid="button-log-performance"
            >
              Log Performance
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
