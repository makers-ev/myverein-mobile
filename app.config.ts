import type { ExpoConfig } from 'expo/config';

const config = {
  name: 'MyVerein',
  slug: 'myverein',
  scheme: 'myverein',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.myverein.app',
    "infoPlist": {
      "ITSAppUsesNonExemptEncryption": false
    },
  },
  android: {
    package: 'com.myverein.app',
    versionCode: 1,
    googleServicesFile: './google-services.json',
    adaptiveIcon: {
      backgroundColor: '#2c4870',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    // Without this plugin Expo falls back to its own generic template splash. The background colors are the
    // `background` token of the default palette (src/theme/palettes.ts, light and dark), so the transition into the app has no color flash.
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#f7f5f0',
        dark: {
          image: './assets/splash-icon.png',
          backgroundColor: '#0e1013',
        },
      },
    ],
    'expo-secure-store',
    'expo-web-browser',
    'expo-localization',
    'expo-notifications',
    [
      'expo-image-picker',
      {
        photosPermission:
          'MyVerein needs access to your photos so you can choose a profile photo. It is also used for photos in damage reports, for membership applications (profile photo, attached photos) and proof documents when founding a club.',
        cameraPermission:
          'MyVerein needs access to the camera so you can take a photo for your profile or a membership application, and scan membership card QR codes.',
        microphonePermission: false,
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'MyVerein needs access to the camera so you can take a photo for your profile or a membership application, and scan membership card QR codes.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    // Re-injects the release signingConfig into android/app/build.gradle on every
    // prebuild (same reason as expo-build-properties above: android/ is regenerated
    // from scratch each build). See plugins/withAndroidReleaseSigning.js.
    './plugins/withAndroidReleaseSigning',
    './plugins/withOptionalHardwareFeatures',
  ],
  locales: {
    de: './locales/de.json',
    en: './locales/en.json',
  },
  extra: {
    description: 'MyVerein ist die Vereinsverwaltung für Mitglieder, Vorstand und externe Kontakte.',
    author: 'LPJ IT-Solutions',
    authorUrl: 'https://github.com/lpj-app',
    primaryColor: '#2c4870',
    defaultLanguage: 'de',
    eas: {
      projectId: '78adc05b-f80e-4386-95dc-b4f214baf331',
    },
  },
  owner: 'thereallpj',
} satisfies ExpoConfig;

export default config;
