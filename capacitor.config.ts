import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mentorai.wellness',
  appName: 'MentoraI',
  webDir: 'dist/public',
  
  // Enhanced Server Configuration for Mobile
  server: {
    androidScheme: 'https',
    cleartext: true,
    // Allow navigation to external URLs
    allowNavigation: [
      'www.youtube.com',
      'youtube.com',
      'fonts.googleapis.com',
      'fonts.gstatic.com'
    ]
  },
  
  // iOS Specific Configuration
  ios: {
    contentInset: 'automatic',
    // Handle safe area insets for notch/home indicator
    scrollEnabled: true,
    // Prevent background color flash on navigation
    backgroundColor: '#0f172a'
  },
  
  // Android Specific Configuration  
  android: {
    // Use legacy web view for better compatibility
    allowMixedContent: false,
    // Capture back button
    captureInput: true,
    // Web view pool for performance
    webContentsDebuggingEnabled: false,
    // Better text rendering
    loggingBehavior: 'none'
  },
  
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#0f172a",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      // Auto hide after launch
      launchAutoHide: true,
      // Fade out animation
      androidSplashResourceName: "splash",
      iosSplashResourceName: "Default"
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0f172a',
      // Overlay web view content (iOS)
      overlaysWebView: false
    },
    Camera: {
      permissions: {
        camera: "Camera access is required for barcode scanning and BMI measurements"
      }
    },
    Geolocation: {
      permissions: {
        location: "Location access is required for tracking runs and finding trails"
      }
    },
    LocalNotifications: {
      smallIcon: "ic_stat_notify",
      iconColor: "#14b8a6",
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"]
    },
    // Keyboard behavior optimization
    Keyboard: {
      resize: 'body',
      style: 'dark',
      resizeOnFullScreen: true
    }
  }
};

export default config;
