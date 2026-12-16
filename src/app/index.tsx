import { Redirect } from 'expo-router';

import { useStore } from '@/store/AppStore';

export default function Index() {
  const { state, ready } = useStore();
  // Wait for this account's saved data, or a returning user would flash onboarding.
  if (!ready) return null;
  return <Redirect href={state.onboarded ? '/(tabs)/sangjit' : '/onboarding'} />;
}
