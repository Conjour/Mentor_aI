# MentoraI Android Build & Play Store Guide

## 🎯 Overview
Your MentoraI wellness app is now configured with Capacitor and ready to be built as a native Android app for the Google Play Store!

## 📱 What's Been Set Up

### ✅ Capacitor Configuration
- **App ID**: `com.mentorai.wellness`
- **App Name**: MentoraI
- **Plugins Installed**:
  - Camera (for barcode scanning & BMI measurements)
  - Geolocation (for GPS tracking & trail discovery)
  - Local Notifications (for reminders & alerts)
  - Haptics (for tactile feedback)
  - Status Bar (for app theming)

### ✅ Permissions Configured
All necessary Android permissions are set in the manifest:
- Camera access
- Location (coarse & fine)
- Push notifications
- Vibration
- Network state
- Wake lock (for activity tracking)

## 🚀 Build Instructions

### Step 1: Build the Web Assets
```bash
npm run build
```
This compiles your React app into optimized production files.

### Step 2: Sync to Android
```bash
npx cap sync android
```
This copies your web assets to the Android project and updates native plugins.

### Step 3: Open Android Studio
```bash
npx cap open android
```
This opens the Android project in Android Studio.

## 🔧 Android Studio Setup

### First Time Setup:
1. **Install Android Studio** (if not already installed)
   - Download from: https://developer.android.com/studio
   - Install Android SDK and tools

2. **Configure Gradle**
   - Android Studio will download dependencies automatically
   - Wait for Gradle sync to complete (shown in bottom status bar)

3. **Set Up Emulator or Device**
   - **Option A - Emulator**: Tools → Device Manager → Create Virtual Device
   - **Option B - Real Device**: Enable Developer Options & USB Debugging on your phone

### Testing Your App:
1. Click the green "Run" button (▶️) in Android Studio
2. Select your emulator or connected device
3. App will install and launch automatically

## 📦 Generating Release Build for Play Store

### Step 1: Create App Icons
You need app icons in multiple sizes. Use these tools:
- **Easy**: https://icon.kitchen (upload a 512x512 icon)
- **Manual**: Create icons for: `mipmap-mdpi`, `mipmap-hdpi`, `mipmap-xhdpi`, `mipmap-xxhdpi`, `mipmap-xxxhdpi`

Place icons in:
```
android/app/src/main/res/mipmap-[density]/ic_launcher.png
```

### Step 1.5: Create Notification Icon (CRITICAL!)
**Required for push notifications to work - app will crash without this:**

1. **Design the icon**:
   - Simple, monochrome white silhouette on transparent background
   - Recognizable at small sizes (24×24dp)
   - Suggested: MentoraI "M" logo or wellness symbol (heart, dumbbell, etc.)

2. **Generate icons using Android Asset Studio**:
   - Go to: https://romannurik.github.io/AndroidAssetStudio/icons-notification.html
   - Upload your design
   - Set name to: `ic_stat_mentorai_notification`
   - Download the generated zip file

3. **Install the icons**:
   - Extract the zip file
   - Copy all drawable-* folders to: `android/app/src/main/res/`
   - The file structure should be:
     ```
     android/app/src/main/res/
       drawable-mdpi/ic_stat_mentorai_notification.png (24x24px)
       drawable-hdpi/ic_stat_mentorai_notification.png (36x36px)
       drawable-xhdpi/ic_stat_mentorai_notification.png (48x48px)
       drawable-xxhdpi/ic_stat_mentorai_notification.png (72x72px)
       drawable-xxxhdpi/ic_stat_mentorai_notification.png (96x96px)
     ```

4. **Verify installation**:
   ```bash
   ls android/app/src/main/res/drawable-*/ic_stat_mentorai_notification.png
   ```
   You should see 5 files listed.

⚠️ **CRITICAL**: Without this icon, push notifications will cause the app to crash on Android!

### Step 2: Create a Keystore
Generate a signing key (required for Play Store):

```bash
keytool -genkey -v -keystore mentorai-release-key.keystore -alias mentorai -keyalg RSA -keysize 2048 -validity 10000
```

**Important**: Save this keystore file and remember the password! You'll need it for all future updates.

### Step 3: Configure Signing in Android Studio
1. In Android Studio, go to: **Build → Generate Signed Bundle/APK**
2. Select **Android App Bundle**
3. Click **Create new...**
4. Browse to your keystore file
5. Enter keystore password and key alias
6. Save the signing config

### Step 4: Build Release AAB
1. Build → Generate Signed Bundle/APK
2. Select **Android App Bundle** (AAB format for Play Store)
3. Choose **release** build variant
4. Check both signature versions (V1 and V2)
5. Click **Finish**

Your signed AAB will be in:
```
android/app/release/app-release.aab
```

## 🏪 Publishing to Google Play Store

### Prerequisites:
1. **Google Play Developer Account** ($25 one-time fee)
   - Sign up at: https://play.google.com/console

2. **App Information Ready**:
   - App name: MentoraI
   - Short description (80 chars)
   - Full description (4000 chars)
   - Category: Health & Fitness
   - Screenshots (at least 2)
   - Feature graphic (1024x500)
   - App icon (512x512)

### Publishing Steps:

#### 1. Create New App in Play Console
- Go to Google Play Console
- Click "Create app"
- Enter app details:
  - **Default language**: English (US)
  - **App name**: MentoraI
  - **Type**: App
  - Select **Free** or **Paid**

#### 2. Complete Store Listing
- **App details**: Add descriptions, screenshots, icons
- **Categorization**: Health & Fitness
- **Contact details**: Your email and privacy policy URL
- **Graphics**: Upload screenshots from your app

#### 3. Set Up App Content
- **Privacy Policy**: Required (create one or use a template)
- **App access**: Specify if login is required
- **Ads**: Indicate if your app contains ads
- **Target audience**: Age rating
- **News apps**: Not applicable
- **COVID-19 contact tracing**: Not applicable
- **Data safety**: Fill out data collection practices

#### 4. Upload Your App
- **Production** track → **Create new release**
- Upload your `app-release.aab` file
- Add release notes
- Review and rollout

#### 5. Submit for Review
- Complete all required sections (green checkmarks)
- Click "Send for review"
- Review typically takes 1-3 days

## 🔄 Updating Your App

When you make changes:

```bash
# 1. Rebuild web assets
npm run build

# 2. Sync to Android
npx cap sync android

# 3. Increment version in android/app/build.gradle
# Update versionCode and versionName

# 4. Build new release AAB in Android Studio

# 5. Upload to Play Console as new release
```

## 🎨 Customization Tips

### Update App Colors:
Edit `android/app/src/main/res/values/styles.xml`

### Update Splash Screen:
- Create splash images for different densities
- Place in `android/app/src/main/res/drawable-[density]/splash.png`

### Configure Deep Links:
Add intent filters in `AndroidManifest.xml` for app deep linking

## 🐛 Troubleshooting

### Build Errors:
- **Gradle sync failed**: File → Invalidate Caches → Restart
- **Plugin errors**: Run `npx cap sync android` again
- **Missing SDK**: Install via Android Studio SDK Manager

### Runtime Issues:
- **Permissions not working**: Check AndroidManifest.xml
- **White screen**: Check browser console in Android Studio Logcat
- **API not connecting**: Configure CORS on your backend

### Debug Console:
View logs in Android Studio:
- **View → Tool Windows → Logcat**
- Filter by your package: `com.mentorai.wellness`

## 📊 Current Configuration Summary

```
App ID: com.mentorai.wellness
App Name: MentoraI
Build Output: dist/public
Android Project: android/
Keystore: (to be created)
Min SDK: 22 (Android 5.1)
Target SDK: 34 (Android 14)
```

## 🎯 Next Steps for You:

1. ✅ Install Android Studio (if needed)
2. ✅ Run `npx cap open android`
3. ✅ Test on emulator or device
4. 📱 Create app icons (512x512 master icon)
5. 🔑 Generate release keystore
6. 📦 Build signed AAB
7. 🏪 Create Play Store listing
8. 🚀 Submit for review!

## 📞 Support Resources

- **Capacitor Docs**: https://capacitorjs.com/docs
- **Android Developers**: https://developer.android.com
- **Play Console Help**: https://support.google.com/googleplay/android-developer

---

**Your app is ready for the Play Store! 🎉**
