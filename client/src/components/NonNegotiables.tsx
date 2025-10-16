import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X, CheckCircle2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { NonNegotiable, NonNegotiableCompletion } from "@shared/schema";

export function NonNegotiables() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newTask, setNewTask] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const { data: nonNegotiables = [], isLoading: loadingTasks } = useQuery<NonNegotiable[]>({
    queryKey: ['/api/users', user?.id, 'non-negotiables'],
    enabled: !!user?.id,
  });

  const { data: completions = [] } = useQuery<NonNegotiableCompletion[]>({
    queryKey: ['/api/users', user?.id, 'non-negotiable-completions', today],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user?.id}/non-negotiable-completions?date=${today}`, {
        credentials: 'include'
      });
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: (title: string) => 
      apiRequest('POST', `/api/users/${user?.id}/non-negotiables`, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'non-negotiables'] });
      setNewTask("");
      setIsAdding(false);
      toast({ description: "Non-negotiable added!" });
    },
    onError: () => {
      toast({ description: "Failed to add non-negotiable", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => 
      apiRequest('DELETE', `/api/users/${user?.id}/non-negotiables/${id}`, undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'non-negotiables'] });
      toast({ description: "Non-negotiable removed" });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (nonNegotiableId: string) => 
      apiRequest('POST', `/api/users/${user?.id}/non-negotiable-completions/toggle`, {
        nonNegotiableId,
        date: today
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ['/api/users', user?.id, 'non-negotiable-completions', today] 
      });
    }
  });

  const isCompleted = (taskId: string) => {
    return completions.some(c => c.nonNegotiableId === taskId);
  };

  const handleAddTask = () => {
    if (newTask.trim()) {
      createMutation.mutate(newTask.trim());
    }
  };

  if (loadingTasks) {
    return (
      <Card data-testid="card-non-negotiables">
        <CardHeader>
          <CardTitle>Daily Non-Negotiables</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-non-negotiables">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          Daily Non-Negotiables
        </CardTitle>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIsAdding(!isAdding)}
          data-testid="button-toggle-add-non-negotiable"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {isAdding && (
          <div className="flex gap-2" data-testid="form-add-non-negotiable">
            <Input
              placeholder="Enter a daily non-negotiable..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
              data-testid="input-non-negotiable-title"
            />
            <Button 
              size="sm" 
              onClick={handleAddTask}
              disabled={createMutation.isPending}
              data-testid="button-add-non-negotiable"
            >
              Add
            </Button>
          </div>
        )}

        {nonNegotiables.length === 0 ? (
          <p className="text-sm text-muted-foreground" data-testid="text-no-non-negotiables">
            No daily non-negotiables yet. Click + to add one!
          </p>
        ) : (
          <div className="space-y-2">
            {nonNegotiables.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-2 rounded-md hover-elevate"
                data-testid={`item-non-negotiable-${task.id}`}
              >
                <Checkbox
                  checked={isCompleted(task.id)}
                  onCheckedChange={() => toggleMutation.mutate(task.id)}
                  data-testid={`checkbox-non-negotiable-${task.id}`}
                />
                <span 
                  className={`flex-1 text-sm ${isCompleted(task.id) ? 'line-through text-muted-foreground' : ''}`}
                  data-testid={`text-non-negotiable-title-${task.id}`}
                >
                  {task.title}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => deleteMutation.mutate(task.id)}
                  data-testid={`button-delete-non-negotiable-${task.id}`}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
