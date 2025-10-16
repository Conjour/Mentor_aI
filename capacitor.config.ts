import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mentorai.wellness',
  appName: 'MentoraI',
  webDir: 'dist/client',
  server: {
    androidScheme: 'https',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#0f172a",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0f172a'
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
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#14b8a6",
    }
  }
};

export default config;
