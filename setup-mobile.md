# 🚀 MentoraI Mobile Setup - Quick Start

## ONE-TIME SETUP

### 1. Add iOS Platform (first time only)
```bash
npx cap add ios
```

### 2. Build Web Assets
```bash
npm run build
```

### 3. Sync to Both Platforms
```bash
npx cap sync
```

## DAILY DEVELOPMENT

### Option A: Interactive Menu (Easiest!)
```bash
./build-mobile.sh
```

### Option B: Direct Platform Launch
```bash
./build-android.sh  # For Android
./build-ios.sh      # For iOS (macOS only)
```

## WHAT YOU GET

✅ **Native Camera** - Faster barcode scanning  
✅ **Native GPS** - Smooth run tracking  
✅ **Push Notifications** - Real reminder alerts  
✅ **Haptic Feedback** - Better UX  
✅ **Offline Support** - Works without internet  
✅ **Native Performance** - 60fps animations  

## NEXT STEPS

1. **Test Development**:
   - Android: Run in Android Studio emulator
   - iOS: Run in Xcode simulator

2. **Test on Real Device**:
   - Android: Enable USB debugging
   - iOS: Connect via USB, trust computer

3. **Deploy to Stores**:
   - Android: See [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md)
   - iOS: See [IOS_BUILD_GUIDE.md](./IOS_BUILD_GUIDE.md)

## TROUBLESHOOTING

**Build fails?**
```bash
npm run build
npx cap sync
```

**Need fresh start?**
```bash
rm -rf android ios
npx cap add android
npx cap add ios
npx cap sync
```

**More help?**  
See [MOBILE_BUILD_GUIDE.md](./MOBILE_BUILD_GUIDE.md)
