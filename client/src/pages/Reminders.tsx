import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Bell, BellOff, Plus, Pencil, Trash2, Clock, Zap } from "lucide-react";
import type { Reminder } from "@shared/schema";

export default function Reminders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [formData, setFormData] = useState({
    type: "time",
    message: "",
    triggerTime: "",
    triggerContext: "",
    repeatInterval: 0,
    enabled: true
  });

  const { data: reminders = [], isLoading } = useQuery<Reminder[]>({
    queryKey: [`/api/users/${user?.id}/reminders`],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", `/api/users/${user?.id}/reminders`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/reminders`] });
      toast({ title: "Reminder created successfully!" });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to create reminder", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      return apiRequest("PATCH", `/api/users/${user?.id}/reminders/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/reminders`] });
      toast({ title: "Reminder updated successfully!" });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to update reminder", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/users/${user?.id}/reminders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/reminders`] });
      toast({ title: "Reminder deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete reminder", variant: "destructive" });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      return apiRequest("PATCH", `/api/users/${user?.id}/reminders/${id}`, { enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/reminders`] });
    }
  });

  const resetForm = () => {
    setFormData({
      type: "time",
      message: "",
      triggerTime: "",
      triggerContext: "",
      repeatInterval: 0,
      enabled: true
    });
    setEditingReminder(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReminder) {
      updateMutation.mutate({ id: editingReminder.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setFormData({
      type: reminder.type,
      message: reminder.message,
      triggerTime: reminder.triggerTime || "",
      triggerContext: reminder.triggerContext || "",
      repeatInterval: reminder.repeatInterval || 0,
      enabled: reminder.enabled ?? true
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this reminder?")) {
      deleteMutation.mutate(id);
    }
  };

  const getReminderIcon = (type: string) => {
    return type === "time" ? <Clock className="w-4 h-4" /> : <Zap className="w-4 h-4" />;
  };

  const getContextLabel = (context: string) => {
    const labels: Record<string, string> = {
      after_workout: "After Workout",
      after_meal: "After Meal",
      before_sleep: "Before Sleep",
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening"
    };
    return labels[context] || context;
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-reminders">Smart Reminders</h1>
          <p className="text-muted-foreground mt-1">Time and context-aware nudges to keep you on track</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} data-testid="button-create-reminder">
              <Plus className="w-4 h-4 mr-2" />
              New Reminder
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-reminder-form">
            <DialogHeader>
              <DialogTitle>{editingReminder ? "Edit Reminder" : "Create Reminder"}</DialogTitle>
              <DialogDescription>
                Set up a smart reminder to nudge you at the right time
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Reminder Type</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger data-testid="select-reminder-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="time">Time-based</SelectItem>
                    <SelectItem value="context">Context-based</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Input
                  id="message"
                  data-testid="input-reminder-message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g., Stand up and stretch"
                  required
                />
              </div>

              {formData.type === "time" ? (
                <div className="space-y-2">
                  <Label htmlFor="triggerTime">Trigger Time</Label>
                  <Input
                    id="triggerTime"
                    type="time"
                    data-testid="input-trigger-time"
                    value={formData.triggerTime}
                    onChange={(e) => setFormData({ ...formData, triggerTime: e.target.value })}
                    required={formData.type === "time"}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="triggerContext">Context</Label>
                  <Select 
                    value={formData.triggerContext} 
                    onValueChange={(value) => setFormData({ ...formData, triggerContext: value })}
                  >
                    <SelectTrigger data-testid="select-trigger-context">
                      <SelectValue placeholder="Select context" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="after_workout">After Workout</SelectItem>
                      <SelectItem value="after_meal">After Meal</SelectItem>
                      <SelectItem value="before_sleep">Before Sleep</SelectItem>
                      <SelectItem value="morning">Morning</SelectItem>
                      <SelectItem value="afternoon">Afternoon</SelectItem>
                      <SelectItem value="evening">Evening</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="repeatInterval">Repeat Interval (minutes, 0 = no repeat)</Label>
                <Input
                  id="repeatInterval"
                  type="number"
                  data-testid="input-repeat-interval"
                  value={formData.repeatInterval}
                  onChange={(e) => setFormData({ ...formData, repeatInterval: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  data-testid="button-submit-reminder"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingReminder ? "Update" : "Create"} Reminder
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading reminders...</p>
        </div>
      ) : reminders.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center">
              <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No reminders yet. Create your first reminder!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <Card key={reminder.id} data-testid={`card-reminder-${reminder.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {getReminderIcon(reminder.type)}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base" data-testid={`text-reminder-message-${reminder.id}`}>
                        {reminder.message}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {reminder.type === "time" && reminder.triggerTime && (
                          <span data-testid={`text-reminder-time-${reminder.id}`}>
                            At {reminder.triggerTime}
                          </span>
                        )}
                        {reminder.type === "context" && reminder.triggerContext && (
                          <span data-testid={`text-reminder-context-${reminder.id}`}>
                            {getContextLabel(reminder.triggerContext)}
                          </span>
                        )}
                        {(reminder.repeatInterval ?? 0) > 0 && (
                          <span className="ml-2">• Repeats every {reminder.repeatInterval} min</span>
                        )}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={reminder.enabled ?? true}
                      onCheckedChange={(checked) => 
                        toggleMutation.mutate({ id: reminder.id, enabled: checked })
                      }
                      data-testid={`switch-reminder-${reminder.id}`}
                    />
                    {reminder.enabled ? (
                      <Bell className="w-4 h-4 text-primary" />
                    ) : (
                      <BellOff className="w-4 h-4 text-muted-foreground" />
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(reminder)}
                      data-testid={`button-edit-reminder-${reminder.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(reminder.id)}
                      data-testid={`button-delete-reminder-${reminder.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
