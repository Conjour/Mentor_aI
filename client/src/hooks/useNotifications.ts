import { useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useQuery } from '@tanstack/react-query';
import type { Reminder } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';

export function useNotifications() {
  const { user } = useAuth();
  const notifiedReminders = useRef<Set<string>>(new Set());

  const { data: reminders = [] } = useQuery<Reminder[]>({
    queryKey: [`/api/users/${user?.id}/reminders`],
    enabled: !!user?.id,
    refetchInterval: 60000, // Check every minute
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

  useEffect(() => {
    if (!user?.id || !reminders.length || Notification.permission !== 'granted') {
      return;
    }

    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
    const currentDay = now.getDay(); // 0 = Sunday, 6 = Saturday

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
        // Context-based reminder (for now, we'll check if it hasn't been triggered recently)
        if (reminder.repeatInterval && hoursSinceLastTrigger >= reminder.repeatInterval) {
          shouldNotify = true;
        }
      }

      if (shouldNotify) {
        notifiedReminders.current.add(reminder.id);
        
        const notification = new Notification('WellPath Reminder', {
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
  }, [reminders, user?.id]);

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
