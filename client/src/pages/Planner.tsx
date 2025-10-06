import { TaskItem } from "@/components/TaskItem";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Planner() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Daily Planner</h1>
          <p className="text-muted-foreground mt-1">Organize your priorities and time blocks</p>
        </div>
        <Button data-testid="button-add-task">
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">High Priority</h2>
          <div className="space-y-2">
            <TaskItem
              title="Morning workout - 30 min HIIT"
              priority="high"
              timeBlock="6:00 AM - 6:30 AM"
            />
            <TaskItem
              title="Review nutrition plan for the week"
              priority="high"
              timeBlock="9:00 AM - 9:30 AM"
            />
            <TaskItem
              title="Complete cold shower challenge"
              priority="high"
              timeBlock="7:00 AM"
            />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Medium Priority</h2>
          <div className="space-y-2">
            <TaskItem
              title="Meal prep for tomorrow"
              priority="medium"
              timeBlock="7:00 PM - 8:00 PM"
            />
            <TaskItem
              title="Study nutrition research"
              priority="medium"
              timeBlock="2:00 PM - 3:00 PM"
            />
            <TaskItem
              title="Weekly reflection journal"
              priority="medium"
            />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Low Priority</h2>
          <div className="space-y-2">
            <TaskItem
              title="Take creatine supplement"
              priority="low"
              completed={true}
            />
            <TaskItem
              title="Log water intake"
              priority="low"
            />
            <TaskItem
              title="Update weekly goals"
              priority="low"
            />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Completed Today</h2>
          <div className="space-y-2">
            <TaskItem
              title="Morning meditation - 10 minutes"
              completed={true}
            />
            <TaskItem
              title="Log breakfast calories"
              completed={true}
            />
            <TaskItem
              title="Take vitamin D supplement"
              completed={true}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
