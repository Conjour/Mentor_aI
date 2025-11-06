#!/bin/bash
# MentoraI Mobile Build Script - Quick Menu

echo "📱 MentoraI Mobile Build Menu"
echo "=============================="
echo ""
echo "What would you like to build?"
echo ""
echo "1) Android"
echo "2) iOS"
echo "3) Both (sync only)"
echo "4) Exit"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
  1)
    echo ""
    echo "🤖 Building for Android..."
    ./build-android.sh
    ;;
  2)
    echo ""
    echo "🍎 Building for iOS..."
    ./build-ios.sh
    ;;
  3)
    echo ""
    echo "📦 Building web assets..."
    npm run build
    echo "🔄 Syncing to both platforms..."
    npx cap sync
    echo "✅ Done! Projects are synced."
    echo "Run 'npx cap open android' or 'npx cap open ios' to continue."
    ;;
  4)
    echo "Goodbye!"
    exit 0
    ;;
  *)
    echo "Invalid choice. Please run the script again."
    exit 1
    ;;
esac
