import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import { useState } from "react";

interface TaskItemProps {
  title: string;
  priority?: "high" | "medium" | "low";
  timeBlock?: string;
  completed?: boolean;
  onToggle?: (completed: boolean) => void;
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
  onToggle 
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
          {timeBlock && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{timeBlock}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
