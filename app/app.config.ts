import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Planti',
  slug: 'planti',
  version: '1.0.0',
  orientation: 'portrait',
  icon: '../release/creo/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'planti',
  ios: {
    supportsTablet: true,
  },
  android: {
    package: 'com.planti.app',
    adaptiveIcon: {
      backgroundColor: '#EDF7F0',
      foregroundImage: '../release/creo/icon.png',
    },
    predictiveBackGestureEnabled: false,
    permissions: ['CAMERA', 'READ_MEDIA_IMAGES', 'POST_NOTIFICATIONS'],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    [
      'expo-image-picker',
      {
        photosPermission: 'Planti uses your photos to let you add a picture of your plant.',
        cameraPermission: 'Planti uses your camera to let you take a picture of your plant.',
      },
    ],
    [
      'expo-notifications',
      {
        icon: '../release/creo/icon.png',
        color: '#3FAE7A',
      },
    ],
    '@react-native-community/datetimepicker',
  ],
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000',
  },
});
