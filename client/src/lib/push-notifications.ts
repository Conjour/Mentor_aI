import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';

export interface PushNotificationService {
  initialize: () => Promise<void>;
  getToken: () => Promise<string | null>;
  isSupported: () => boolean;
}

class PushNotificationServiceImpl implements PushNotificationService {
  private token: string | null = null;

  isSupported(): boolean {
    return Capacitor.isNativePlatform();
  }

  async initialize(): Promise<void> {
    if (!this.isSupported()) {
      console.log('Push notifications are not supported on web platform');
      return;
    }

    try {
      // Request permission
      const result = await PushNotifications.requestPermissions();
      
      if (result.receive === 'granted') {
        // Register for push notifications
        await PushNotifications.register();

        // Listen for registration success
        PushNotifications.addListener('registration', (token: Token) => {
          console.log('Push registration success, token:', token.value);
          this.token = token.value;
          this.sendTokenToBackend(token.value);
        });

        // Listen for registration errors
        PushNotifications.addListener('registrationError', (error: any) => {
          console.error('Push registration error:', error);
        });

        // Listen for push notifications received while app is in foreground
        PushNotifications.addListener(
          'pushNotificationReceived',
          (notification: PushNotificationSchema) => {
            console.log('Push notification received:', notification);
            this.handleForegroundNotification(notification);
          }
        );

        // Listen for push notification actions (user tapped notification)
        PushNotifications.addListener(
          'pushNotificationActionPerformed',
          (action: ActionPerformed) => {
            console.log('Push notification action:', action);
            this.handleNotificationTap(action);
          }
        );
      } else {
        console.warn('Push notification permission not granted');
      }
    } catch (error) {
      console.error('Error initializing push notifications:', error);
    }
  }

  async getToken(): Promise<string | null> {
    return this.token;
  }

  private async sendTokenToBackend(token: string): Promise<void> {
    try {
      // Send token to your backend
      const response = await fetch('/api/push-notifications/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          platform: Capacitor.getPlatform(), // 'ios' or 'android'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to register push token');
      }

      console.log('Push token registered with backend');
    } catch (error) {
      console.error('Error sending token to backend:', error);
    }
  }

  private handleForegroundNotification(notification: PushNotificationSchema): void {
    // Handle notification while app is open
    // You might want to show an in-app notification or update UI
    console.log('Foreground notification:', {
      title: notification.title,
      body: notification.body,
      data: notification.data,
    });

    // Example: Show a toast notification
    // You can dispatch a custom event or use your toast system
    const event = new CustomEvent('push-notification', {
      detail: notification,
    });
    window.dispatchEvent(event);
  }

  private handleNotificationTap(action: ActionPerformed): void {
    // Handle when user taps on a notification
    const data = action.notification.data;
    
    // Navigate to specific screens based on notification data
    if (data.type === 'workout_reminder') {
      window.location.href = '/workouts';
    } else if (data.type === 'meal_reminder') {
      window.location.href = '/nutrition';
    } else if (data.type === 'water_reminder') {
      window.location.href = '/water-intake';
    } else if (data.type === 'challenge_completed') {
      window.location.href = '/challenges';
    } else if (data.type === 'habit_reminder') {
      window.location.href = '/habits';
    }
    
    console.log('Navigated based on notification action');
  }

  async cleanup(): Promise<void> {
    if (this.isSupported()) {
      await PushNotifications.removeAllListeners();
    }
  }
}

export const pushNotificationService = new PushNotificationServiceImpl();

// Usage example in your app:
/*
import { pushNotificationService } from '@/lib/push-notifications';

// In your app initialization (e.g., App.tsx)
useEffect(() => {
  if (pushNotificationService.isSupported()) {
    pushNotificationService.initialize();
  }
  
  return () => {
    pushNotificationService.cleanup();
  };
}, []);

// Listen for foreground notifications
useEffect(() => {
  const handleNotification = (event: any) => {
    const notification = event.detail;
    toast({
      title: notification.title,
      description: notification.body,
    });
  };
  
  window.addEventListener('push-notification', handleNotification);
  
  return () => {
    window.removeEventListener('push-notification', handleNotification);
  };
}, []);
*/
