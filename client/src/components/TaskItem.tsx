import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Trash2, Shield } from "lucide-react";
import { useState } from "react";

interface TaskItemProps {
  title: string;
  priority?: "high" | "medium" | "low";
  timeBlock?: string;
  completed?: boolean;
  nonNegotiable?: boolean;
  onToggle?: (completed: boolean) => void;
  onDelete?: () => void;
}

const priorityColors = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-chart-4/10 text-chart-4",
  low: "bg-chart-3/10 text-chart-3",
};

export function TaskItem({ 
  title, 
  priority, 
  timeBlock, 
  completed: initialCompleted = false,
  nonNegotiable = false,
  onToggle,
  onDelete
}: TaskItemProps) {
  const [completed, setCompleted] = useState(initialCompleted);

  const handleToggle = (checked: boolean) => {
    setCompleted(checked);
    onToggle?.(checked);
    console.log('Task toggled:', title, checked);
  };

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover-elevate">
      <Checkbox 
        checked={completed} 
        onCheckedChange={handleToggle}
        data-testid={`checkbox-task-${title.toLowerCase().replace(/\s+/g, '-')}`}
        className="mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <p className={`font-medium ${completed ? 'line-through text-muted-foreground' : ''}`}>
          {title}
        </p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {priority && (
            <Badge variant="outline" className={`${priorityColors[priority]} text-xs`}>
              {priority}
            </Badge>
          )}
          {nonNegotiable && (
            <Badge variant="outline" className="bg-primary/10 text-primary text-xs" data-testid="badge-non-negotiable">
              <Shield className="h-3 w-3 mr-1" />
              Non-Negotiable
            </Badge>
          )}
          {timeBlock && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{timeBlock}</span>
            </div>
          )}
        </div>
      </div>
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          data-testid={`button-delete-task-${title.toLowerCase().replace(/\s+/g, '-')}`}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
