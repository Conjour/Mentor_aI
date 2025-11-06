# 📱 MentoraI Mobile App Build Guide

## 🎯 Quick Start

Your MentoraI app is fully configured for native mobile deployment with Capacitor!

### ⚡ Super Quick Build

```bash
# Choose your platform:
./build-mobile.sh   # Interactive menu - easiest!
./build-android.sh  # Android only
./build-ios.sh      # iOS only (macOS required)
```

## 📦 What's Already Configured

### ✅ Capacitor Plugins Installed
- **@capacitor/camera** - Barcode scanning, BMI measurements
- **@capacitor/geolocation** - GPS tracking for runs, trail discovery
- **@capacitor/push-notifications** - Native push alerts (NEW!)
- **@capacitor/local-notifications** - Scheduled reminders
- **@capacitor/haptics** - Tactile feedback
- **@capacitor/status-bar** - App theme integration

### ✅ App Configuration
- **App ID**: `com.mentorai.wellness`
- **App Name**: MentoraI
- **Bundle**: `dist/public`

### ✅ Platforms
- **Android**: ✅ Configured (Android Studio required)
- **iOS**: ⚙️ Ready to add (macOS + Xcode required)

## 🚀 Platform-Specific Guides

Choose your platform:

### 📱 Android
**Full Guide**: See [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md)

**Quick Steps**:
```bash
./build-android.sh
```

**Requirements**:
- Android Studio
- Java JDK 17+
- Android SDK

**Output**: APK/AAB for Google Play Store

---

### 🍎 iOS
**Full Guide**: See [IOS_BUILD_GUIDE.md](./IOS_BUILD_GUIDE.md)

**Quick Steps**:
```bash
# First time only:
npx cap add ios

# Then build:
./build-ios.sh
```

**Requirements**:
- macOS computer
- Xcode 14+
- Apple Developer Account ($99/year)

**Output**: IPA for App Store

## 🔧 Development Workflow

### Making Code Changes

```bash
# 1. Make your changes to React/server code

# 2. Build & sync to mobile platforms
npm run build
npx cap sync

# 3. Open platform IDE
npx cap open android  # or
npx cap open ios
```

### Testing

**Android**:
- Emulator: Built into Android Studio
- Real Device: Enable USB Debugging

**iOS**:
- Simulator: Built into Xcode
- Real Device: Connect via USB/WiFi

## 📲 Push Notifications Setup

### 🤖 Android (Firebase Cloud Messaging)

1. **Create Firebase Project**
   - Go to https://console.firebase.google.com
   - Create new project → Add Android app
   - Package name: `com.mentorai.wellness`
   - Download `google-services.json`

2. **Add to Project**
   ```bash
   # Place file in:
   android/app/google-services.json
   ```

3. **Get Server Key**
   - Firebase Console → Project Settings → Cloud Messaging
   - Copy "Server key" for your backend

4. **Backend Integration**
   ```javascript
   // Your backend can now send notifications:
   const admin = require('firebase-admin');
   
   admin.initializeApp({
     credential: admin.credential.cert(serviceAccount)
   });
   
   // Send notification
   admin.messaging().send({
     token: deviceToken,
     notification: {
       title: 'Time for your workout!',
       body: 'Let\'s crush those goals 💪'
     }
   });
   ```

### 🍎 iOS (Apple Push Notification Service)

1. **Generate APNs Key**
   - Apple Developer Portal → Certificates, Keys
   - Create new Key → Enable APNs
   - Download .p8 file (only chance!)
   - Note Key ID and Team ID

2. **Configure App**
   - Xcode → Target → Signing & Capabilities
   - Add "Push Notifications" capability
   - Enable "Background Modes" → "Remote notifications"

3. **Backend Integration**
   ```javascript
   // Use apns2 library
   const apn = require('apn');
   
   const provider = new apn.Provider({
     token: {
       key: 'path/to/AuthKey.p8',
       keyId: 'KEY_ID',
       teamId: 'TEAM_ID'
     },
     production: false
   });
   
   // Send notification
   const notification = new apn.Notification({
     alert: 'Time for your workout!',
     sound: 'default',
     badge: 1
   });
   
   provider.send(notification, deviceToken);
   ```

### 📝 Frontend Implementation

Add to your app (already integrated):

```typescript
import { PushNotifications } from '@capacitor/push-notifications';

// Request permission
await PushNotifications.requestPermissions();

// Register for push
await PushNotifications.register();

// Get device token
PushNotifications.addListener('registration', (token) => {
  console.log('Push token:', token.value);
  // Send to your backend
  sendTokenToBackend(token.value);
});

// Handle received notification
PushNotifications.addListener('pushNotificationReceived', (notification) => {
  console.log('Notification received:', notification);
});

// Handle notification tap
PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
  console.log('Notification tapped:', action);
  // Navigate to specific screen
});
```

## 🎨 Customization

### App Icons
- **Android**: Use [icon.kitchen](https://icon.kitchen)
- **iOS**: Use [appicon.co](https://www.appicon.co)
- Required: 1024x1024 PNG

### Splash Screens
- **Android**: `android/app/src/main/res/drawable-*/splash.png`
- **iOS**: Edit in Xcode LaunchScreen.storyboard

### Colors
- **Android**: `android/app/src/main/res/values/styles.xml`
- **iOS**: Xcode → Assets.xcassets

## 📊 Build Sizes

Typical app sizes:
- **Android APK**: ~15-25 MB
- **Android AAB**: ~12-20 MB (what you upload to Play Store)
- **iOS IPA**: ~20-30 MB

## 🔍 Testing Checklist

Before submitting to stores:

- [ ] Test on real devices (iOS & Android)
- [ ] Test all permissions (camera, location, notifications)
- [ ] Test offline functionality
- [ ] Test app icons at all sizes
- [ ] Test push notifications
- [ ] Test deep links (if configured)
- [ ] Run on different screen sizes
- [ ] Test landscape and portrait modes
- [ ] Verify all features work natively
- [ ] Check app startup time
- [ ] Test background location (for runs)

## 🚀 Deployment

### Google Play Store
**Full Guide**: [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md#publishing-to-google-play-store)

**Estimated Timeline**: 1-3 days review

**Requirements**:
- $25 one-time developer fee
- Signed AAB bundle
- Privacy policy URL
- Screenshots and descriptions

### Apple App Store
**Full Guide**: [IOS_BUILD_GUIDE.md](./IOS_BUILD_GUIDE.md#publishing-to-app-store)

**Estimated Timeline**: 24-48 hours review

**Requirements**:
- $99/year developer fee
- Archived IPA
- App Store assets
- Privacy policy
- Screenshots and preview videos

## 🐛 Common Issues

### "Build failed" in Android Studio
```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npx cap sync android
```

### White screen on app launch
- Check browser console in IDE debugger
- Verify `dist/public` has index.html
- Run `npm run build` again

### Permissions not working
- **Android**: Check `AndroidManifest.xml`
- **iOS**: Check Info.plist usage descriptions

### Push notifications not received
- Test on real device (not simulator for iOS)
- Verify server keys configured
- Check notification permissions in device settings

## 📞 Support

**Documentation**:
- [Capacitor Docs](https://capacitorjs.com)
- [Android Developers](https://developer.android.com)
- [Apple Developer](https://developer.apple.com)

**Common Commands**:
```bash
# See all Capacitor commands
npx cap help

# Update Capacitor
npm install @capacitor/cli@latest @capacitor/core@latest
npm install @capacitor/android@latest @capacitor/ios@latest

# Rebuild everything
npm run build && npx cap sync
```

---

## 🎉 Ready to Build!

Choose your path:

1. **Quick Start** → Run `./build-mobile.sh`
2. **Android Deep Dive** → Read [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md)
3. **iOS Deep Dive** → Read [IOS_BUILD_GUIDE.md](./IOS_BUILD_GUIDE.md)

**Your wellness app is ready to go native! 💪**
