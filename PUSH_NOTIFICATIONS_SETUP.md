# 🔔 Push Notifications Setup - Production Credentials

## Current Status

### ✅ What's Complete
- Push notification plugin installed (@capacitor/push-notifications)
- Frontend service implemented (client/src/lib/push-notifications.ts)
- Backend routes configured (server/push-notifications.ts)
- Token registration API endpoints working
- Framework ready for production credentials

### ⚠️ What Needs Configuration
- Firebase Cloud Messaging (FCM) credentials for Android
- Apple Push Notification Service (APNs) credentials for iOS
- Production token persistence (currently in-memory, needs database storage)
- Real APNs/FCM integration (currently stubbed)

---

## Production Setup Required

### 🤖 Android - Firebase Cloud Messaging

#### 1. Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click "Add Project"
3. Name: MentoraI
4. Follow setup wizard

#### 2. Add Android App to Firebase
1. In Firebase Console → Project Settings → Add App → Android
2. Android package name: `com.mentorai.wellness`
3. Download `google-services.json`
4. Place in: `android/app/google-services.json`

#### 3. Get FCM Server Key
1. Firebase Console → Project Settings → Cloud Messaging
2. Under "Cloud Messaging API (Legacy)" → Enable if needed
3. Copy **Server Key**
4. Add to environment variables:
   ```bash
   FIREBASE_SERVER_KEY=your_server_key_here
   ```

#### 4. Install Firebase Admin SDK
```bash
npm install firebase-admin
```

#### 5. Implement Real Sending
Uncomment the FCM code in `server/push-notifications.ts`:

```typescript
// Replace the stubbed sendAndroidPushNotification with:
import * as admin from 'firebase-admin';

// Initialize once at startup
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });
}

export async function sendAndroidPushNotification(
  deviceToken: string,
  notification: { title: string; body: string; data?: Record<string, any> }
): Promise<void> {
  const message = {
    token: deviceToken,
    notification: {
      title: notification.title,
      body: notification.body,
    },
    data: notification.data || {},
    android: {
      priority: 'high' as const,
      notification: {
        icon: 'ic_stat_mentorai_notification',
        color: '#14b8a6',
      },
    },
  };
  
  const result = await admin.messaging().send(message);
  console.log('Android push sent:', result);
}
```

---

### 🍎 iOS - Apple Push Notification Service

#### 1. Generate APNs Authentication Key
1. Go to https://developer.apple.com/account
2. Certificates, Identifiers & Profiles → Keys → +
3. Key Name: MentoraI Push Notifications
4. Enable: Apple Push Notifications service (APNs)
5. Click Continue → Register
6. **Download the .p8 file** (you can only download once!)
7. Note the:
   - Key ID (e.g., ABC123DEF4)
   - Team ID (found in top right of developer portal)

#### 2. Configure Environment Variables
```bash
APNS_KEY_ID=ABC123DEF4
APNS_TEAM_ID=YOURTEAMID
APNS_KEY_PATH=/path/to/AuthKey_ABC123DEF4.p8
# Or inline the key content:
APNS_KEY_CONTENT="-----BEGIN PRIVATE KEY-----\n..."
```

#### 3. Install APNs Library
```bash
npm install apn
```

#### 4. Implement Real Sending
Uncomment the APNs code in `server/push-notifications.ts`:

```typescript
// Replace the stubbed sendIOSPushNotification with:
import * as apn from 'apn';

const apnsProvider = new apn.Provider({
  token: {
    key: process.env.APNS_KEY_PATH || Buffer.from(process.env.APNS_KEY_CONTENT || '', 'utf-8'),
    keyId: process.env.APNS_KEY_ID!,
    teamId: process.env.APNS_TEAM_ID!,
  },
  production: process.env.NODE_ENV === 'production',
});

export async function sendIOSPushNotification(
  deviceToken: string,
  notification: { title: string; body: string; data?: Record<string, any>; badge?: number }
): Promise<void> {
  const apnNotification = new apn.Notification({
    alert: {
      title: notification.title,
      body: notification.body,
    },
    sound: 'default',
    badge: notification.badge || 0,
    payload: notification.data || {},
    topic: 'com.mentorai.wellness', // Your bundle ID
  });
  
  const result = await apnsProvider.send(apnNotification, deviceToken);
  console.log('iOS push sent:', result);
}
```

---

## Database Token Persistence

### Current Issue
Push tokens are stored in memory (Map) and lost on server restart.

### Solution: Add to Database Schema

Add to `shared/schema.ts`:

```typescript
export const pushTokens = pgTable("push_tokens", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token").notNull(),
  platform: varchar("platform").notNull(), // 'ios' or 'android'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPushTokenSchema = createInsertSchema(pushTokens);
export type PushToken = typeof pushTokens.$inferSelect;
```

Update `server/storage.ts`:

```typescript
interface IStorage {
  // ... existing methods ...
  
  // Push token methods
  savePushToken(userId: string, token: string, platform: 'ios' | 'android'): Promise<PushToken>;
  getUserPushTokens(userId: string): Promise<PushToken[]>;
  deletePushToken(userId: string, token: string): Promise<void>;
}
```

Update `server/push-notifications.ts` to use storage instead of Map:

```typescript
import { storage } from './storage';

export async function registerPushToken(userId: string, token: string, platform: 'ios' | 'android'): Promise<void> {
  await storage.savePushToken(userId, token, platform);
  console.log(`Registered push token for user ${userId} (${platform})`);
}

export async function getUserPushTokens(userId: string): Promise<PushToken[]> {
  return await storage.getUserPushTokens(userId);
}
```

Run migration:
```bash
npm run db:push
```

---

## Testing Push Notifications

### Test on Real Devices
**Important**: iOS push notifications only work on real devices, not simulators!

### 1. Frontend - Request Permission
Already implemented in `client/src/lib/push-notifications.ts`. Initialize in your app:

```typescript
import { pushNotificationService } from '@/lib/push-notifications';

// In App.tsx or similar
useEffect(() => {
  if (pushNotificationService.isSupported()) {
    pushNotificationService.initialize();
  }
}, []);
```

### 2. Backend - Send Test Notification
Development endpoint (only in NODE_ENV=development):

```bash
POST /api/push-notifications/test
```

This will send a test notification to all registered devices for the authenticated user.

### 3. Manual Testing
```typescript
import { sendPushNotificationToUser } from './server/push-notifications';

// In any route or scheduled job
await sendPushNotificationToUser('user-id-here', {
  title: 'Test Notification',
  body: 'Hello from MentoraI!',
  data: { type: 'test' },
});
```

---

## Checklist for Production

Before deploying push notifications to production:

### Android
- [ ] Firebase project created
- [ ] `google-services.json` added to android/app/
- [ ] Firebase Admin SDK installed
- [ ] Environment variables set (FIREBASE_PROJECT_ID, etc.)
- [ ] Real FCM sending code uncommented and tested
- [ ] Notification icon created (ic_stat_mentorai_notification)

### iOS  
- [ ] APNs key generated and downloaded (.p8 file)
- [ ] Environment variables set (APNS_KEY_ID, APNS_TEAM_ID, etc.)
- [ ] apn package installed
- [ ] Real APNs sending code uncommented and tested
- [ ] Push Notifications capability added in Xcode
- [ ] Tested on real device (not simulator)

### Backend
- [ ] Database schema updated for push tokens
- [ ] Token persistence implemented via storage layer
- [ ] Removed in-memory Map storage
- [ ] Error handling for invalid tokens
- [ ] Automatic token cleanup on failures

### Testing
- [ ] Tested permission request flow
- [ ] Tested token registration
- [ ] Tested actual notification delivery
- [ ] Tested notification tap navigation
- [ ] Tested foreground notifications
- [ ] Tested background notifications
- [ ] Tested with app closed

---

## Current Development State

**You can develop and test the mobile apps now** without completing push notification production setup.

The framework is in place:
- ✅ Frontend service handles permissions and token registration
- ✅ Backend routes accept and store tokens
- ✅ Sending functions are defined (just need credentials to activate)

To activate production push:
1. Get Firebase credentials (Android)
2. Get APNs credentials (iOS)  
3. Uncomment the real sending code
4. Add database persistence
5. Test on real devices

**The mobile apps will work fine without push notifications** - they'll just skip that feature gracefully.
