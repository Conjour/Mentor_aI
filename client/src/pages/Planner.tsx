import { TaskItem } from "@/components/TaskItem";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Task } from "@shared/schema";

export default function Planner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    priority: "medium",
    timeBlock: "",
  });
  const today = new Date().toISOString().split('T')[0];

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['/api/users', user?.id, 'tasks'],
    enabled: !!user?.id,
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: typeof newTask) => {
      return apiRequest('POST', `/api/users/${user?.id}/tasks`, {
        ...data,
        date: today,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      toast({
        title: "Task created!",
        description: "Your new task has been added to the planner.",
      });
      setIsDialogOpen(false);
      setNewTask({
        title: "",
        priority: "medium",
        timeBlock: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create task",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      return apiRequest('PATCH', `/api/users/${user?.id}/tasks/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'stats'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update task",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'tasks'] });
      toast({
        title: "Task deleted",
        description: "Your task has been removed from the planner.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete task",
        variant: "destructive",
      });
    },
  });

  const handleCreateTask = () => {
    if (!newTask.title) {
      toast({
        title: "Missing information",
        description: "Please enter a task title",
        variant: "destructive",
      });
      return;
    }
    createTaskMutation.mutate(newTask);
  };

  const handleToggleTask = (taskId: string, completed: boolean) => {
    updateTaskMutation.mutate({ id: taskId, completed });
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTaskMutation.mutate(taskId);
  };

  const highPriorityTasks = tasks.filter(t => t.priority === "high" && !t.completed);
  const mediumPriorityTasks = tasks.filter(t => t.priority === "medium" && !t.completed);
  const lowPriorityTasks = tasks.filter(t => t.priority === "low" && !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif font-bold">Daily Planner</h1>
          <p className="text-muted-foreground mt-1">Organize your priorities and time blocks</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-task">
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {isLoading ? (
        <Card className="p-6">
          <p className="text-muted-foreground text-center">Loading tasks...</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">High Priority</h2>
            {highPriorityTasks.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No high priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {highPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="high"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Medium Priority</h2>
            {mediumPriorityTasks.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No medium priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {mediumPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="medium"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Low Priority</h2>
            {lowPriorityTasks.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No low priority tasks
              </p>
            ) : (
              <div className="space-y-2">
                {lowPriorityTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority="low"
                    timeBlock={task.timeBlock || undefined}
                    completed={false}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Completed Today</h2>
            {completedTasks.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                No completed tasks yet
              </p>
            ) : (
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    title={task.title}
                    priority={task.priority as 'high' | 'medium' | 'low' | undefined}
                    timeBlock={task.timeBlock || undefined}
                    completed={true}
                    onToggle={(completed) => handleToggleTask(task.id, completed)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a new task to your daily planner
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                placeholder="e.g., Morning workout - 30 min HIIT"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                data-testid="input-task-title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value) => setNewTask({ ...newTask, priority: value })}
                >
                  <SelectTrigger id="task-priority" data-testid="select-task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-time">Time Block (optional)</Label>
                <Input
                  id="task-time"
                  placeholder="e.g., 9:00 AM - 10:00 AM"
                  value={newTask.timeBlock}
                  onChange={(e) => setNewTask({ ...newTask, timeBlock: e.target.value })}
                  data-testid="input-task-time"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateTask}
                disabled={createTaskMutation.isPending}
                data-testid="button-save-task"
              >
                {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
