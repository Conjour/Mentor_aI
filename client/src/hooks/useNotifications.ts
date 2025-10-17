import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useQuery } from '@tanstack/react-query';
import type { Reminder, WaterLog, StepsLog, Habit, HabitLog } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { LocalNotifications } from '@capacitor/local-notifications';

export function useNotifications() {
  const { user } = useAuth();
  const notifiedReminders = useRef<Set<string>>(new Set());
  const [permission, setPermission] = useState<'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' | 'default' | 'unsupported'>('default');
  const today = new Date().toISOString().split('T')[0];

  const { data: reminders = [] } = useQuery<Reminder[]>({
    queryKey: [`/api/users/${user?.id}/reminders`],
    enabled: !!user?.id,
    refetchInterval: 60000, // Check every minute
  });

  // Fetch user activity data for context evaluation
  const { data: waterLog } = useQuery<WaterLog | null>({
    queryKey: [`/api/users/${user?.id}/water-logs`],
    enabled: !!user?.id,
    refetchInterval: 60000,
  });

  const { data: stepsLog } = useQuery<StepsLog | null>({
    queryKey: [`/api/users/${user?.id}/steps-logs`],
    enabled: !!user?.id,
    refetchInterval: 60000,
  });

  const { data: habits = [] } = useQuery<Habit[]>({
    queryKey: [`/api/users/${user?.id}/habits`],
    enabled: !!user?.id,
    refetchInterval: 60000,
  });

  useEffect(() => {
    const checkPermission = async () => {
      try {
        const result = await LocalNotifications.checkPermissions();
        setPermission(result.display);
        
        if (result.display === 'prompt') {
          const requested = await LocalNotifications.requestPermissions();
          setPermission(requested.display);
        }
      } catch (error) {
        console.log('Notifications not supported or permission check failed');
        setPermission('unsupported');
      }
    };
    
    checkPermission();
  }, []);

  // Context evaluation function
  const evaluateContext = (context: string): boolean => {
    const now = new Date();
    const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

    switch (context.toLowerCase()) {
      case 'hydrate':
      case 'drink water':
      case 'water':
        // Check if user hasn't logged water in the last 2 hours
        const waterGoal = 2000;
        const waterToday = waterLog?.cups || 0;
        return waterToday < waterGoal && waterToday < (waterGoal * 0.7); // Less than 70% of goal
      
      case 'stand up':
      case 'move':
      case 'walk':
      case 'steps':
        // Check if user hasn't logged many steps recently
        const stepsGoal = 10000;
        const stepsToday = stepsLog?.steps || 0;
        return stepsToday < (stepsGoal * 0.3); // Less than 30% of step goal
      
      case 'habit':
      case 'check habits':
        // Check if user has incomplete habits today
        return habits.some(habit => habit.currentStreak === 0);
      
      case 'exercise':
      case 'workout':
        // Check if user hasn't logged much activity
        const activityThreshold = 1000;
        return (stepsLog?.steps || 0) < activityThreshold;
      
      default:
        return false;
    }
  };

  useEffect(() => {
    if (!user?.id || !reminders.length || permission !== 'granted') {
      return;
    }

    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    reminders.forEach(async (reminder) => {
      if (!reminder.enabled || notifiedReminders.current.has(reminder.id)) {
        return;
      }

      let shouldNotify = false;
      const lastTriggered = reminder.lastTriggered ? new Date(reminder.lastTriggered) : null;
      const hoursSinceLastTrigger = lastTriggered 
        ? (now.getTime() - lastTriggered.getTime()) / (1000 * 60 * 60) 
        : Infinity;

      // Check if reminder should trigger based on type
      if (reminder.type === 'time' && reminder.triggerTime) {
        // Time-based reminder
        if (currentTime === reminder.triggerTime) {
          // Check repeat interval (in hours)
          if (reminder.repeatInterval && hoursSinceLastTrigger >= reminder.repeatInterval) {
            shouldNotify = true;
          } else if (!reminder.repeatInterval && (!lastTriggered || hoursSinceLastTrigger >= 24)) {
            // No repeat interval means once per day
            shouldNotify = true;
          }
        }
      } else if (reminder.type === 'context' && reminder.triggerContext) {
        // Context-based reminder - evaluate actual user behavior
        const contextMatches = evaluateContext(reminder.triggerContext);
        const repeatInterval = reminder.repeatInterval || 2; // Default 2 hours for context reminders
        
        if (contextMatches && hoursSinceLastTrigger >= repeatInterval) {
          shouldNotify = true;
        }
      }

      if (shouldNotify) {
        notifiedReminders.current.add(reminder.id);
        
        try {
          await LocalNotifications.schedule({
            notifications: [
              {
                title: 'MentoraI Reminder',
                body: reminder.message,
                id: Math.abs(reminder.id.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0) | 0, 0)),
                schedule: { at: new Date(Date.now() + 1000) }, // Trigger in 1 second
                sound: undefined,
                attachments: undefined,
                actionTypeId: '',
                extra: { reminderId: reminder.id }
              }
            ]
          });

          // Mark as triggered on backend
          await apiRequest('POST', `/api/users/${user.id}/reminders/${reminder.id}/trigger`, {});
        } catch (error) {
          console.error('Failed to send notification:', error);
        }

        // Allow notification again after a short cooldown (5 minutes)
        setTimeout(() => {
          notifiedReminders.current.delete(reminder.id);
        }, 5 * 60 * 1000);
      }
    });
  }, [reminders, user?.id, waterLog, stepsLog, habits, permission]);

  const requestPermission = async () => {
    try {
      const result = await LocalNotifications.checkPermissions();
      
      if (result.display === 'granted') {
        setPermission('granted');
        return 'granted';
      }

      const requested = await LocalNotifications.requestPermissions();
      setPermission(requested.display);
      return requested.display;
    } catch (error) {
      console.log('Could not request notification permissions');
      setPermission('unsupported');
      return 'unsupported';
    }
  };

  return {
    permission,
    requestPermission,
  };
}
