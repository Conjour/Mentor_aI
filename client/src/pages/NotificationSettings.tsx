import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { notificationService } from "@/lib/notificationService";
import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";

export default function NotificationSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [permissionGranted, setPermissionGranted] = useState(false);

  const { data: preferences, isLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/notification-preferences`],
    enabled: !!user?.id,
  });

  useEffect(() => {
    const checkPermission = async () => {
      const granted = await notificationService.checkPermission();
      setPermissionGranted(granted);
    };
    checkPermission();
  }, []);

  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: any) => {
      return apiRequest(`/api/users/${user?.id}/notification-preferences`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/notification-preferences`] });
      toast({
        title: "Settings updated",
        description: "Your notification preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update notification preferences.",
        variant: "destructive",
      });
    },
  });

  const handleRequestPermission = async () => {
    const granted = await notificationService.requestPermission();
    setPermissionGranted(granted);
    
    if (granted) {
      toast({
        title: "Notifications enabled",
        description: "You'll now receive reminders and alerts on this device.",
      });
    } else {
      toast({
        title: "Permission denied",
        description: "Please enable notifications in your device settings.",
        variant: "destructive",
      });
    }
  };

  const handleToggle = async (key: string, value: boolean) => {
    await updatePreferencesMutation.mutateAsync({ [key]: value });
    
    if (value && permissionGranted) {
      if (key === 'workoutReminders' && preferences?.workoutReminderTime) {
        await notificationService.scheduleWorkoutReminder(preferences.workoutReminderTime);
      } else if (key === 'waterReminders' && preferences?.waterReminderInterval) {
        await notificationService.scheduleWaterReminder(preferences.waterReminderInterval);
      } else if (key === 'moodCheckReminders' && preferences?.moodCheckTime) {
        await notificationService.scheduleMoodCheckReminder(preferences.moodCheckTime);
      }
    } else if (!value) {
      if (key === 'workoutReminders') {
        await notificationService.cancel(1001);
      } else if (key === 'waterReminders') {
        await notificationService.cancel(1002);
      } else if (key === 'moodCheckReminders') {
        await notificationService.cancel(1003);
      }
    }
  };

  const handleTimeChange = async (key: string, value: string) => {
    await updatePreferencesMutation.mutateAsync({ [key]: value });
    
    if (permissionGranted) {
      if (key === 'workoutReminderTime' && preferences?.workoutReminders) {
        await notificationService.scheduleWorkoutReminder(value);
      } else if (key === 'moodCheckTime' && preferences?.moodCheckReminders) {
        await notificationService.scheduleMoodCheckReminder(value);
      }
    }
  };

  const handleIntervalChange = async (value: number) => {
    await updatePreferencesMutation.mutateAsync({ waterReminderInterval: value });
    
    if (permissionGranted && preferences?.waterReminders) {
      await notificationService.scheduleWaterReminder(value);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Notification Settings</h1>
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Notification Settings</h1>

      {/* Permission Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {permissionGranted ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
            Notification Permissions
          </CardTitle>
          <CardDescription>
            {permissionGranted 
              ? "Notifications are enabled on this device" 
              : "Enable notifications to receive reminders and alerts"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!permissionGranted && (
            <Button onClick={handleRequestPermission} data-testid="button-enable-notifications">
              Enable Notifications
            </Button>
          )}
          {permissionGranted && (
            <p className="text-sm text-muted-foreground">
              ✓ You'll receive notifications based on your preferences below
            </p>
          )}
        </CardContent>
      </Card>

      {/* Workout Reminders */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Workout Reminders</CardTitle>
          <CardDescription>Get reminded to complete your daily workouts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="workout-reminders">Enable workout reminders</Label>
            <Switch
              id="workout-reminders"
              checked={preferences?.workoutReminders ?? true}
              onCheckedChange={(checked) => handleToggle('workoutReminders', checked)}
              data-testid="switch-workout-reminders"
            />
          </div>
          {preferences?.workoutReminders && (
            <div className="space-y-2">
              <Label htmlFor="workout-time">Reminder time</Label>
              <Input
                id="workout-time"
                type="time"
                value={preferences?.workoutReminderTime ?? "08:00"}
                onChange={(e) => handleTimeChange('workoutReminderTime', e.target.value)}
                data-testid="input-workout-time"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Water Reminders */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Hydration Reminders</CardTitle>
          <CardDescription>Stay hydrated throughout the day</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="water-reminders">Enable hydration reminders</Label>
            <Switch
              id="water-reminders"
              checked={preferences?.waterReminders ?? true}
              onCheckedChange={(checked) => handleToggle('waterReminders', checked)}
              data-testid="switch-water-reminders"
            />
          </div>
          {preferences?.waterReminders && (
            <div className="space-y-2">
              <Label htmlFor="water-interval">Reminder interval (minutes)</Label>
              <Input
                id="water-interval"
                type="number"
                min="30"
                max="480"
                step="30"
                value={preferences?.waterReminderInterval ?? 120}
                onChange={(e) => handleIntervalChange(parseInt(e.target.value))}
                data-testid="input-water-interval"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mood Check Reminders */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Daily Reflection</CardTitle>
          <CardDescription>Log your mood and energy levels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="mood-reminders">Enable daily reflection reminders</Label>
            <Switch
              id="mood-reminders"
              checked={preferences?.moodCheckReminders ?? true}
              onCheckedChange={(checked) => handleToggle('moodCheckReminders', checked)}
              data-testid="switch-mood-reminders"
            />
          </div>
          {preferences?.moodCheckReminders && (
            <div className="space-y-2">
              <Label htmlFor="mood-time">Reminder time</Label>
              <Input
                id="mood-time"
                type="time"
                value={preferences?.moodCheckTime ?? "20:00"}
                onChange={(e) => handleTimeChange('moodCheckTime', e.target.value)}
                data-testid="input-mood-time"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Other Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Other Notifications</CardTitle>
          <CardDescription>Manage additional alerts and notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="supplement-reminders">Supplement reminders</Label>
            <Switch
              id="supplement-reminders"
              checked={preferences?.supplementReminders ?? true}
              onCheckedChange={(checked) => handleToggle('supplementReminders', checked)}
              data-testid="switch-supplement-reminders"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="challenge-notifications">Challenge updates</Label>
            <Switch
              id="challenge-notifications"
              checked={preferences?.challengeNotifications ?? true}
              onCheckedChange={(checked) => handleToggle('challengeNotifications', checked)}
              data-testid="switch-challenge-notifications"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="recovery-alerts">Recovery alerts</Label>
            <Switch
              id="recovery-alerts"
              checked={preferences?.recoveryAlerts ?? true}
              onCheckedChange={(checked) => handleToggle('recoveryAlerts', checked)}
              data-testid="switch-recovery-alerts"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="training-load-alerts">Training load alerts</Label>
            <Switch
              id="training-load-alerts"
              checked={preferences?.trainingLoadAlerts ?? true}
              onCheckedChange={(checked) => handleToggle('trainingLoadAlerts', checked)}
              data-testid="switch-training-load-alerts"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
