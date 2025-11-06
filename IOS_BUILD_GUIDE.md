# MentoraI iOS Build & App Store Guide

## 🎯 Overview
Your MentoraI wellness app is configured with Capacitor and ready to be built as a native iOS app for the App Store!

## 📱 What's Been Set Up

### ✅ Capacitor Configuration
- **App ID**: `com.mentorai.wellness`
- **App Name**: MentoraI
- **Plugins Installed**:
  - Camera (for barcode scanning & BMI measurements)
  - Geolocation (for GPS tracking & trail discovery)
  - Push Notifications (for reminders & alerts)
  - Local Notifications (for scheduled reminders)
  - Haptics (for tactile feedback)
  - Status Bar (for app theming)

### ✅ Permissions Configured
All necessary iOS permissions are set in Info.plist:
- Camera access
- Location (when in use & always)
- Push notifications
- Photo library access
- Motion & fitness tracking

## 🚀 Build Instructions

### Prerequisites
- **macOS** computer (required for iOS development)
- **Xcode** 14+ installed from Mac App Store
- **Apple Developer Account** ($99/year for App Store)

### Step 1: Initialize iOS Project
```bash
npx cap add ios
```
This creates the iOS project structure.

### Step 2: Build the Web Assets
```bash
npm run build
```
This compiles your React app into optimized production files.

### Step 3: Sync to iOS
```bash
npx cap sync ios
```
This copies your web assets to the iOS project and updates native plugins.

### Step 4: Open Xcode
```bash
npx cap open ios
```
Or use the quick script:
```bash
./build-ios.sh
```

## 🔧 Xcode Setup

### First Time Setup:

1. **Configure Signing**
   - Select your project in the navigator
   - Select the "App" target
   - Go to "Signing & Capabilities" tab
   - Check "Automatically manage signing"
   - Select your Team (Apple Developer Account)

2. **Set Bundle Identifier**
   - Should already be: `com.mentorai.wellness`
   - Must be unique across App Store

3. **Configure Capabilities**
   These are already added, but verify:
   - ✅ Push Notifications
   - ✅ Background Modes (Location updates, Remote notifications)
   - ✅ Associated Domains (if using deep links)

4. **Set Up Simulator or Device**
   - **Option A - Simulator**: Select iPhone simulator from device list
   - **Option B - Real Device**: Connect iPhone and select it from device list
     - May need to trust computer on device

### Testing Your App:
1. Select a simulator or connected device
2. Click the "Run" button (▶️) or press ⌘R
3. App will build, install, and launch automatically

## 📦 Generating Release Build for App Store

### Step 1: Create App Icons
You need app icons in multiple sizes. Use these tools:
- **Easy**: https://www.appicon.co (upload a 1024x1024 icon)
- **Manual**: Create icons for all required sizes

Place icons in:
```
ios/App/App/Assets.xcassets/AppIcon.appiconset/
```

### Step 2: Create Launch Screen (Splash)
Edit the storyboard:
```
ios/App/App/Base.lproj/LaunchScreen.storyboard
```

Or use Xcode's visual editor:
1. Open project in Xcode
2. Navigate to `LaunchScreen.storyboard`
3. Design your splash screen visually

### Step 3: Configure App Information

Edit `ios/App/App/Info.plist` to set:
- **Display Name**: MentoraI
- **Privacy Descriptions** (required for permissions):
  ```xml
  <key>NSCameraUsageDescription</key>
  <string>Camera access is required for barcode scanning and BMI measurements</string>
  
  <key>NSLocationWhenInUseUsageDescription</key>
  <string>Location access is required for tracking runs and finding trails</string>
  
  <key>NSLocationAlwaysUsageDescription</key>
  <string>Location access allows background tracking of outdoor activities</string>
  
  <key>NSPhotoLibraryUsageDescription</key>
  <string>Photo access is needed to save workout progress photos</string>
  
  <key>NSMotionUsageDescription</key>
  <string>Motion tracking helps count steps and track activities</string>
  ```

### Step 4: Configure Push Notifications

#### A. Apple Push Notification Service (APNs) Setup:
1. **Log in to Apple Developer Portal**
   - Go to: https://developer.apple.com/account
   
2. **Create an App ID**
   - Certificates, Identifiers & Profiles → Identifiers → +
   - Select "App IDs" → Continue
   - Description: MentoraI Wellness
   - Bundle ID: `com.mentorai.wellness` (explicit)
   - Capabilities: Check "Push Notifications"
   - Register

3. **Create APNs Key**
   - Keys → + (Add Key)
   - Key Name: MentoraI Push Notifications
   - Enable: Apple Push Notifications service (APNs)
   - Continue → Register
   - **Download the .p8 key file** (you can only download once!)
   - Note the Key ID and Team ID

4. **Save These Credentials**:
   - Key ID (from portal)
   - Team ID (from portal)
   - Auth Key (.p8 file you downloaded)
   - Bundle ID: `com.mentorai.wellness`

#### B. Configure in Xcode:
1. Open project in Xcode
2. Select target → Signing & Capabilities
3. Verify "Push Notifications" capability is added
4. Enable "Background Modes" → Check "Remote notifications"

### Step 5: Create Distribution Certificate & Provisioning Profile

1. **In Xcode**: Product → Archive
2. This will automatically create certificates if needed
3. Or manually create in Apple Developer Portal:
   - Certificates → + → Apple Distribution
   - Follow CSR creation steps
   - Download and install certificate

### Step 6: Archive Your App

1. **Select "Any iOS Device (arm64)" as destination**
   - Do NOT use simulator
   
2. **Clean Build Folder**
   - Product → Clean Build Folder (⌘⇧K)

3. **Archive**
   - Product → Archive (⌘B then wait)
   - This creates a distributable archive

4. **Upload to App Store Connect**
   - Window → Organizer → Archives
   - Select your archive
   - Click "Distribute App"
   - App Store Connect → Upload
   - Follow prompts (automatic signing recommended)

## 🏪 Publishing to App Store

### Prerequisites:
1. **Apple Developer Account** ($99/year)
   - Enroll at: https://developer.apple.com/programs/enroll

2. **App Store Connect Access**
   - https://appstoreconnect.apple.com

### Publishing Steps:

#### 1. Create App in App Store Connect
- Go to App Store Connect
- My Apps → + → New App
- Platforms: iOS
- Name: MentoraI
- Primary Language: English (U.S.)
- Bundle ID: Select `com.mentorai.wellness`
- SKU: `mentorai-wellness-001`
- User Access: Full Access

#### 2. Complete App Information
- **App Privacy**: Privacy Policy URL (required)
- **Category**: Primary - Health & Fitness
- **Age Rating**: Complete questionnaire
- **App Review Information**: Contact details
- **Version Information**: What's new in this version

#### 3. Pricing and Availability
- **Price**: Select Free or set price
- **Availability**: Select countries/regions
- **App Store Distribution**: Make available

#### 4. Prepare Screenshots
Required sizes (use iOS simulators):
- **6.7" Display** (iPhone 14 Pro Max): 1290 x 2796
- **6.5" Display** (iPhone 11 Pro Max): 1242 x 2688
- **5.5" Display** (iPhone 8 Plus): 1242 x 2208

Optional:
- iPad Pro (12.9"): 2048 x 2732
- iPad Pro (11"): 1668 x 2388

Tools:
- Take screenshots in Xcode simulators: ⌘S
- Or use `xcrun simctl io booted screenshot screenshot.png`

#### 5. App Store Assets
- **App Icon**: 1024x1024 PNG (no alpha)
- **App Preview Video** (optional): 15-30 second demo
- **App Description**: 4000 characters max
- **Keywords**: 100 characters (comma-separated)
- **Support URL**: Your support page
- **Marketing URL** (optional): Your marketing site

#### 6. Build Upload & Submission
1. Upload build via Xcode (see Step 6 above)
2. Wait for processing (10-60 minutes)
3. In App Store Connect, select the build
4. Add export compliance information
5. Submit for Review

#### 7. Review Process
- Initial review: 24-48 hours typically
- May request additional information
- Monitor status in App Store Connect
- Respond to any reviewer feedback promptly

## 🔄 Updating Your App

When you make changes:

```bash
# 1. Increment version in ios/App/App.xcodeproj
# Update CFBundleShortVersionString (1.0.1) and CFBundleVersion (2)

# 2. Rebuild web assets
npm run build

# 3. Sync to iOS
npx cap sync ios

# 4. Archive new build in Xcode
# Product → Archive

# 5. Upload to App Store Connect as new build

# 6. Submit update for review
```

## 🎨 Customization Tips

### Update App Colors:
Edit theme in Xcode:
```
ios/App/App/Assets.xcassets/AccentColor.colorset/
```

### Configure Status Bar:
Already set in capacitor.config.ts:
- Style: Dark content (dark icons on light background)
- Background: Matches app theme

### Deep Links / Universal Links:
1. Add Associated Domains capability in Xcode
2. Configure in `ios/App/App/App.entitlements`
3. Create apple-app-site-association file on server

## 🐛 Troubleshooting

### Build Errors:

**Signing Issues:**
- Go to Signing & Capabilities
- Uncheck "Automatically manage signing"
- Then re-check it
- Select your team again

**CocoaPods Errors:**
```bash
cd ios/App
pod repo update
pod install
```

**Build Failed - Missing SDK:**
- Xcode → Preferences → Locations
- Set Command Line Tools to latest Xcode

### Runtime Issues:

**White Screen:**
- Check Safari Web Inspector: Develop → Simulator → MentoraI
- Look for JavaScript errors

**Permissions Not Working:**
- Verify Info.plist has all usage descriptions
- Check Settings → MentoraI → Permissions on device

**Push Notifications Not Received:**
- Verify APNs certificate is valid
- Test on real device (not simulator)
- Check notification permissions in Settings

### Debug Console:
View logs in Xcode:
- **Debug Console**: View → Debug Area → Show Debug Area (⌘⇧Y)
- Filter by "MentoraI" or "Capacitor"
- Use Safari Web Inspector for frontend logs

## 📊 Current Configuration Summary

```
App ID: com.mentorai.wellness
App Name: MentoraI
Build Output: dist/public
iOS Project: ios/App/
Min iOS: 13.0
Target iOS: Latest
```

## 🎯 Quick Start Checklist

### Development:
- [ ] Run `npx cap add ios` (first time only)
- [ ] Run `./build-ios.sh` to build and open Xcode
- [ ] Configure signing with your Apple ID
- [ ] Test on simulator or device

### App Store Submission:
- [ ] Create 1024x1024 app icon
- [ ] Set up APNs for push notifications
- [ ] Take screenshots (6.7", 6.5", 5.5")
- [ ] Write app description & keywords
- [ ] Create App Store Connect listing
- [ ] Archive and upload build
- [ ] Submit for review

## 📞 Support Resources

- **Capacitor iOS**: https://capacitorjs.com/docs/ios
- **Apple Developer**: https://developer.apple.com
- **App Store Connect**: https://help.apple.com/app-store-connect
- **Human Interface Guidelines**: https://developer.apple.com/design/human-interface-guidelines/ios

---

**Your iOS app is ready for the App Store! 🎉**

**Quick Build Command:**
```bash
./build-ios.sh
```
