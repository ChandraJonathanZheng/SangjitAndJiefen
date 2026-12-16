import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json holds the static config. This file adds the Google Sign-In plugin with the iOS URL
// scheme (the reversed iOS client ID), which can be overridden per environment.
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME || 'com.googleusercontent.apps.415991226561-d739bl43iejb06b3v73nvkatc082f7mc';
  return {
    ...config,
    name: config.name ?? 'Sangjit & Jiefen',
    slug: config.slug ?? 'sangjit-jiefen',
    plugins: [
      ...(config.plugins ?? []),
      ...(iosUrlScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme }] as [string, unknown]] : []),
    ],
  };
};
