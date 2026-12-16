// Import only the weights we use, so the other font files are not bundled.
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppStoreProvider, useStore } from '@/store/AppStore';
import { color, font } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export const headerOptions = {
  headerStyle: { backgroundColor: color.paper },
  headerShadowVisible: false,
  headerTintColor: color.zhu,
  headerTitleStyle: { fontFamily: font.display, fontSize: 18, color: color.ink },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: color.paper },
};

function Root() {
  const { ready } = useStore();
  const [fontsLoaded] = useFonts({ YoungSerif_400Regular, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold });
  const show = ready && fontsLoaded;

  useEffect(() => {
    if (show) SplashScreen.hideAsync().catch(() => {});
  }, [show]);

  if (!show) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={headerOptions}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/shio" options={{ title: '' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="guest/add" options={{ presentation: 'formSheet', title: 'Tambah tamu', sheetAllowedDetents: [0.75, 1] }} />
        <Stack.Screen name="guest/[id]" options={{ presentation: 'formSheet', title: 'Ubah tamu', sheetAllowedDetents: [0.75, 1] }} />
        <Stack.Screen name="guest/qr" options={{ presentation: 'formSheet', title: 'QR tamu', sheetAllowedDetents: [0.85] }} />
        <Stack.Screen name="celebrate" options={{ presentation: 'transparentModal', animation: 'fade', headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppStoreProvider>
      <Root />
    </AppStoreProvider>
  );
}
