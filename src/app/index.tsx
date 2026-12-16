import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { Body, PrimaryButton, Screen, Title } from '@/components/ui';
import { useStore } from '@/store/AppStore';

export default function Index() {
  const { state, ready, space, loadError, refresh } = useStore();
  if (!ready) {
    // First open on this phone and the server can't be reached: say so, offer a retry.
    if (!loadError) return null;
    return (
      <Screen footer={<PrimaryButton label="Coba lagi" onPress={() => refresh().catch(() => {})} />}>
        <View style={{ marginTop: 96, gap: 8 }}>
          <Title>Belum tersambung</Title>
          <Body muted>{loadError}</Body>
        </View>
      </Screen>
    );
  }
  if (!space) return <Redirect href="/onboarding" />;
  return <Redirect href={state.onboarded ? '/(tabs)/sangjit' : '/onboarding/shio'} />;
}
