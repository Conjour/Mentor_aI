#!/bin/bash
# MentoraI iOS Build Script

echo "🚀 Building MentoraI for iOS..."

# Step 1: Build web assets
echo "📦 Building web assets..."
npm run build

# Step 2: Sync to iOS
echo "🔄 Syncing to iOS..."
npx cap sync ios

# Step 3: Open in Xcode
echo "📱 Opening Xcode..."
npx cap open ios

echo "✅ Done! Xcode should now be open."
echo "Next steps:"
echo "1. Select a simulator or connected device"
echo "2. Click the Run button (▶️) to test"
echo "3. To release: Product → Archive"
echo "4. See IOS_BUILD_GUIDE.md for detailed instructions"
