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

import { AuthProvider, useAuth } from '@/auth/AuthProvider';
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

function AppStack() {
  const { status } = useAuth();
  const signedIn = status === 'signedIn';
  return (
    <Stack screenOptions={headerOptions}>
      {/* Login is required before anything else (decided by product). */}
      <Stack.Protected guard={signedIn} redirectTo="(auth)/login">
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/join" options={{ title: '' }} />
        <Stack.Screen name="onboarding/shio" options={{ title: '' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="account" options={{ title: 'Akun' }} />
        {/* Full screens, not form sheets: the keyboard hid the sheet's submit button, and QR → edit needs to stack. */}
        <Stack.Screen name="guest/add" options={{ title: 'Tambah tamu' }} />
        <Stack.Screen name="guest/[id]" options={{ title: 'Ubah tamu' }} />
        <Stack.Screen name="guest/qr" options={{ title: 'QR tamu' }} />
        <Stack.Screen name="guest/scan" options={{ title: 'Pindai QR tamu' }} />
        <Stack.Screen name="celebrate" options={{ presentation: 'transparentModal', animation: 'fade', headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/register" options={{ title: '' }} />
      </Stack.Protected>
    </Stack>
  );
}

function Root() {
  const { status } = useAuth();
  const { ready, loadError } = useStore();
  const [fontsLoaded] = useFonts({ YoungSerif_400Regular, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold });
  // Keep the splash until we know who is signed in and their data is loaded.
  const showApp = fontsLoaded && status !== 'loading' && (status === 'signedOut' || ready || !!loadError);

  useEffect(() => {
    if (showApp) SplashScreen.hideAsync().catch(() => {});
  }, [showApp]);

  // The Stack is always rendered so the router has its navigator from the first render.
  return (
    <>
      <StatusBar style="dark" />
      <AppStack />
    </>
  );
}

function WithStore() {
  const { status, user, authFetch } = useAuth();
  return (
    <AppStoreProvider userId={status === 'signedIn' ? user?.id ?? null : null} authFetch={authFetch}>
      <Root />
    </AppStoreProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <WithStore />
    </AuthProvider>
  );
}
