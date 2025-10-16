#!/bin/bash
# MentoraI Android Build Script

echo "🚀 Building MentoraI for Android..."

# Step 1: Build web assets
echo "📦 Building web assets..."
npm run build

# Step 2: Sync to Android
echo "🔄 Syncing to Android..."
npx cap sync android

# Step 3: Open in Android Studio
echo "📱 Opening Android Studio..."
npx cap open android

echo "✅ Done! Android Studio should now be open."
echo "Next steps:"
echo "1. Click the Run button (▶️) to test on emulator/device"
echo "2. To release: Build → Generate Signed Bundle/APK"
echo "3. See ANDROID_BUILD_GUIDE.md for detailed instructions"
