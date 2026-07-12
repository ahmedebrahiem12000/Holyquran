import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.holyquran.app',
  appName: 'HolyQuran',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_notification',
      iconColor: '#B8892A',
      sound: 'default',
    },
    Geolocation: {
      // Request precise location
    },
  },
};

export default config;
