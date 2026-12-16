import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json holds the static config. This file only adds the Google Sign-In plugin when it is
// configured, because the plugin refuses to build without an iOS URL scheme.
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;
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
