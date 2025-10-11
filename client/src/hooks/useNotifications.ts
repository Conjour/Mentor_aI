import { useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useQuery } from '@tanstack/react-query';
import type { Reminder, WaterLog, StepsLog, Habit, HabitLog } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';

export function useNotifications() {
  const { user } = useAuth();
  const notifiedReminders = useRef<Set<string>>(new Set());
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
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return;
    }

    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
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
    if (!user?.id || !reminders.length || Notification.permission !== 'granted') {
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
        
        const notification = new Notification('MentoraI Reminder', {
          body: reminder.message,
          icon: '/favicon.ico',
          tag: reminder.id,
          requireInteraction: false,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
        };

        // Mark as triggered on backend
        try {
          await apiRequest('POST', `/api/users/${user.id}/reminders/${reminder.id}/trigger`, {});
        } catch (error) {
          console.error('Failed to update reminder trigger time:', error);
        }

        // Allow notification again after a short cooldown (5 minutes)
        setTimeout(() => {
          notifiedReminders.current.delete(reminder.id);
        }, 5 * 60 * 1000);
      }
    });
  }, [reminders, user?.id, waterLog, stepsLog, habits]);

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      return 'unsupported';
    }

    if (Notification.permission === 'granted') {
      return 'granted';
    }

    const permission = await Notification.requestPermission();
    return permission;
  };

  return {
    permission: 'Notification' in window ? Notification.permission : 'unsupported',
    requestPermission,
  };
}
