import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Edit, Play } from "lucide-react";
import { type CalendarEvent } from "@shared/schema";

interface WorkoutActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent | null;
  onEdit: () => void;
  onBeginWorkout: () => void;
}

export function WorkoutActionDialog({
  open,
  onOpenChange,
  event,
  onEdit,
  onBeginWorkout,
}: WorkoutActionDialogProps) {
  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-workout-action">
        <DialogHeader>
          <DialogTitle data-testid="text-workout-title">{event.title}</DialogTitle>
          <DialogDescription data-testid="text-workout-description">
            {event.description || "Choose an action for this workout"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-4">
          <Button
            onClick={() => {
              onBeginWorkout();
              onOpenChange(false);
            }}
            className="w-full justify-start gap-3"
            size="lg"
            data-testid="button-begin-workout"
          >
            <Play className="h-5 w-5" />
            Begin Workout
          </Button>
          
          <Button
            onClick={() => {
              onEdit();
              onOpenChange(false);
            }}
            variant="outline"
            className="w-full justify-start gap-3"
            size="lg"
            data-testid="button-edit-workout"
          >
            <Edit className="h-5 w-5" />
            Edit Event
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
