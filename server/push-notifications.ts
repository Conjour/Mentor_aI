// Server-side push notification management
// This file provides utilities for sending push notifications to iOS and Android devices

import type { Express } from "express";

// Types for push notification tokens
export interface PushToken {
  userId: string;
  token: string;
  platform: 'ios' | 'android';
  createdAt: Date;
}

// In-memory storage for demo (replace with database in production)
const pushTokens: Map<string, PushToken[]> = new Map();

/**
 * Register a push notification token for a user
 */
export function registerPushToken(userId: string, token: string, platform: 'ios' | 'android'): void {
  const userTokens = pushTokens.get(userId) || [];
  
  // Remove existing token if it exists
  const filteredTokens = userTokens.filter(t => t.token !== token);
  
  // Add new token
  filteredTokens.push({
    userId,
    token,
    platform,
    createdAt: new Date(),
  });
  
  pushTokens.set(userId, filteredTokens);
  console.log(`Registered push token for user ${userId} (${platform})`);
}

/**
 * Get all push tokens for a user
 */
export function getUserPushTokens(userId: string): PushToken[] {
  return pushTokens.get(userId) || [];
}

/**
 * Remove a push token
 */
export function removePushToken(userId: string, token: string): void {
  const userTokens = pushTokens.get(userId) || [];
  const filteredTokens = userTokens.filter(t => t.token !== token);
  pushTokens.set(userId, filteredTokens);
}

/**
 * Send push notification to iOS device using APNs
 * 
 * To use this in production:
 * 1. Install: npm install apn
 * 2. Get your .p8 key from Apple Developer Portal
 * 3. Set environment variables: APNS_KEY_ID, APNS_TEAM_ID, APNS_KEY_PATH
 */
export async function sendIOSPushNotification(
  deviceToken: string,
  notification: {
    title: string;
    body: string;
    data?: Record<string, any>;
    badge?: number;
  }
): Promise<void> {
  // Example implementation (requires apn package):
  /*
  const apn = require('apn');
  
  const provider = new apn.Provider({
    token: {
      key: process.env.APNS_KEY_PATH!, // Path to .p8 file
      keyId: process.env.APNS_KEY_ID!,
      teamId: process.env.APNS_TEAM_ID!,
    },
    production: process.env.NODE_ENV === 'production',
  });
  
  const apnNotification = new apn.Notification({
    alert: {
      title: notification.title,
      body: notification.body,
    },
    sound: 'default',
    badge: notification.badge || 0,
    payload: notification.data || {},
    topic: 'com.mentorai.wellness', // Your app bundle ID
  });
  
  const result = await provider.send(apnNotification, deviceToken);
  console.log('iOS push sent:', result);
  */
  
  console.log('iOS push notification would be sent:', {
    token: deviceToken,
    notification,
  });
}

/**
 * Send push notification to Android device using FCM
 * 
 * To use this in production:
 * 1. Install: npm install firebase-admin
 * 2. Download service account JSON from Firebase Console
 * 3. Set GOOGLE_APPLICATION_CREDENTIALS env var
 */
export async function sendAndroidPushNotification(
  deviceToken: string,
  notification: {
    title: string;
    body: string;
    data?: Record<string, any>;
  }
): Promise<void> {
  // Example implementation (requires firebase-admin package):
  /*
  const admin = require('firebase-admin');
  
  // Initialize once at app startup
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
  
  const message = {
    token: deviceToken,
    notification: {
      title: notification.title,
      body: notification.body,
    },
    data: notification.data || {},
    android: {
      priority: 'high',
      notification: {
        icon: 'ic_stat_mentorai_notification',
        color: '#14b8a6',
      },
    },
  };
  
  const result = await admin.messaging().send(message);
  console.log('Android push sent:', result);
  */
  
  console.log('Android push notification would be sent:', {
    token: deviceToken,
    notification,
  });
}

/**
 * Send push notification to a user on all their devices
 */
export async function sendPushNotificationToUser(
  userId: string,
  notification: {
    title: string;
    body: string;
    data?: Record<string, any>;
    badge?: number;
  }
): Promise<void> {
  const tokens = getUserPushTokens(userId);
  
  const promises = tokens.map(async (tokenInfo) => {
    try {
      if (tokenInfo.platform === 'ios') {
        await sendIOSPushNotification(tokenInfo.token, notification);
      } else if (tokenInfo.platform === 'android') {
        await sendAndroidPushNotification(tokenInfo.token, notification);
      }
    } catch (error) {
      console.error(`Failed to send push to ${tokenInfo.platform} token:`, error);
      // Token might be invalid, consider removing it
      removePushToken(userId, tokenInfo.token);
    }
  });
  
  await Promise.all(promises);
}

/**
 * Example: Send reminder notifications
 */
export async function sendWorkoutReminder(userId: string): Promise<void> {
  await sendPushNotificationToUser(userId, {
    title: 'Time for your workout! 💪',
    body: 'Let\'s crush those goals and build that streak!',
    data: {
      type: 'workout_reminder',
      screen: '/workouts',
    },
    badge: 1,
  });
}

export async function sendWaterReminder(userId: string): Promise<void> {
  await sendPushNotificationToUser(userId, {
    title: 'Hydration check! 💧',
    body: 'Have you logged your water intake today?',
    data: {
      type: 'water_reminder',
      screen: '/water-intake',
    },
    badge: 1,
  });
}

export async function sendMealReminder(userId: string): Promise<void> {
  await sendPushNotificationToUser(userId, {
    title: 'Meal time! 🍽️',
    body: 'Don\'t forget to log your nutrition',
    data: {
      type: 'meal_reminder',
      screen: '/nutrition',
    },
    badge: 1,
  });
}

export async function sendChallengeCompleted(userId: string, challengeName: string): Promise<void> {
  await sendPushNotificationToUser(userId, {
    title: 'Challenge Completed! 🎉',
    body: `Congratulations on completing "${challengeName}"!`,
    data: {
      type: 'challenge_completed',
      screen: '/challenges',
    },
    badge: 1,
  });
}

/**
 * Setup push notification routes
 */
export function setupPushNotificationRoutes(app: Express): void {
  // Register push token
  app.post('/api/push-notifications/register', async (req, res) => {
    try {
      const { token, platform } = req.body;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      
      if (!token || !platform) {
        return res.status(400).json({ error: 'Token and platform required' });
      }
      
      if (platform !== 'ios' && platform !== 'android') {
        return res.status(400).json({ error: 'Platform must be ios or android' });
      }
      
      registerPushToken(userId, token, platform);
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error registering push token:', error);
      res.status(500).json({ error: 'Failed to register push token' });
    }
  });
  
  // Unregister push token
  app.post('/api/push-notifications/unregister', async (req, res) => {
    try {
      const { token } = req.body;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      
      if (!token) {
        return res.status(400).json({ error: 'Token required' });
      }
      
      removePushToken(userId, token);
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error unregistering push token:', error);
      res.status(500).json({ error: 'Failed to unregister push token' });
    }
  });
  
  // Test endpoint to send a push notification (development only)
  if (process.env.NODE_ENV === 'development') {
    app.post('/api/push-notifications/test', async (req, res) => {
      try {
        const userId = (req as any).user?.id;
        
        if (!userId) {
          return res.status(401).json({ error: 'Not authenticated' });
        }
        
        await sendPushNotificationToUser(userId, {
          title: 'Test Notification',
          body: 'This is a test push notification from MentoraI!',
          data: {
            type: 'test',
          },
        });
        
        res.json({ success: true, message: 'Test notification sent' });
      } catch (error) {
        console.error('Error sending test notification:', error);
        res.status(500).json({ error: 'Failed to send test notification' });
      }
    });
  }
}
