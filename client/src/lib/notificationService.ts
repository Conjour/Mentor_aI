import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export interface NotificationConfig {
  id: number;
  title: string;
  body: string;
  schedule?: {
    at: Date;
    repeats?: boolean;
    every?: 'minute' | 'hour' | 'day' | 'week' | 'month';
  };
}

class NotificationService {
  private isNative = Capacitor.isNativePlatform();

  async requestPermission(): Promise<boolean> {
    if (!this.isNative) {
      console.log('Notifications only available on mobile');
      return false;
    }

    try {
      const permission = await LocalNotifications.requestPermissions();
      return permission.display === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  async checkPermission(): Promise<boolean> {
    if (!this.isNative) return false;

    try {
      const permission = await LocalNotifications.checkPermissions();
      return permission.display === 'granted';
    } catch (error) {
      console.error('Error checking notification permission:', error);
      return false;
    }
  }

  async schedule(config: NotificationConfig): Promise<void> {
    if (!this.isNative) {
      console.log('Notifications only available on mobile');
      return;
    }

    try {
      const hasPermission = await this.checkPermission();
      if (!hasPermission) {
        await this.requestPermission();
      }

      const options: ScheduleOptions = {
        notifications: [
          {
            id: config.id,
            title: config.title,
            body: config.body,
            schedule: config.schedule,
            sound: undefined,
            attachments: undefined,
            actionTypeId: '',
            extra: null,
          },
        ],
      };

      await LocalNotifications.schedule(options);
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  }

  async cancel(id: number): Promise<void> {
    if (!this.isNative) return;

    try {
      await LocalNotifications.cancel({ notifications: [{ id }] });
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  async cancelAll(): Promise<void> {
    if (!this.isNative) return;

    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  async scheduleWorkoutReminder(time: string): Promise<void> {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);

    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    await this.schedule({
      id: 1001,
      title: 'Workout Reminder',
      body: "Time to get moving! Check your workout plan for today.",
      schedule: {
        at: scheduledTime,
        repeats: true,
        every: 'day',
      },
    });
  }

  async scheduleWaterReminder(intervalMinutes: number): Promise<void> {
    const baseId = 1002;
    for (let i = 0; i < 10; i++) {
      await this.cancel(baseId + i);
    }
    
    const now = new Date();
    const notifications = [];
    
    for (let i = 0; i < 10; i++) {
      const scheduledTime = new Date(now.getTime() + (intervalMinutes * (i + 1) * 60000));
      notifications.push({
        id: baseId + i,
        title: 'Hydration Reminder',
        body: "Stay hydrated! Time to drink some water.",
        schedule: {
          at: scheduledTime,
        },
      });
    }

    for (const notification of notifications) {
      await this.schedule(notification);
    }
  }

  async scheduleMoodCheckReminder(time: string): Promise<void> {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);

    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    await this.schedule({
      id: 1003,
      title: 'Daily Reflection',
      body: "How are you feeling today? Log your mood and energy levels.",
      schedule: {
        at: scheduledTime,
        repeats: true,
        every: 'day',
      },
    });
  }

  async sendRecoveryAlert(recoveryScore: number): Promise<void> {
    let title = '';
    let body = '';

    if (recoveryScore < 33) {
      title = 'Low Recovery Alert';
      body = `Your recovery score is ${recoveryScore}%. Consider rest or light activity today.`;
    } else if (recoveryScore < 67) {
      title = 'Moderate Recovery';
      body = `Your recovery score is ${recoveryScore}%. Listen to your body during workouts.`;
    } else {
      title = 'Great Recovery';
      body = `Your recovery score is ${recoveryScore}%. You're ready for a challenging workout!`;
    }

    await this.schedule({
      id: Math.floor(Math.random() * 10000) + 2000,
      title,
      body,
    });
  }

  async sendTrainingLoadAlert(tsb: number): Promise<void> {
    let title = '';
    let body = '';

    if (tsb < -20) {
      title = 'High Training Load Warning';
      body = 'Your training stress is very high. Consider adding a rest day.';
    } else if (tsb > 10) {
      title = 'Building Fitness';
      body = 'Your training load is well managed. Keep up the good work!';
    }

    if (title) {
      await this.schedule({
        id: Math.floor(Math.random() * 10000) + 3000,
        title,
        body,
      });
    }
  }

  async sendChallengeNotification(challengeName: string): Promise<void> {
    await this.schedule({
      id: Math.floor(Math.random() * 10000) + 4000,
      title: 'Challenge Update',
      body: `Don't forget about "${challengeName}"! Keep pushing!`,
    });
  }
}

export const notificationService = new NotificationService();
