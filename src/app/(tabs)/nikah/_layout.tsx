import { Stack } from 'expo-router';

import { headerOptions } from '../../_layout';

export default function NikahLayout() {
  return (
    <Stack screenOptions={headerOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[stage]" options={{ title: '' }} />
    </Stack>
  );
}
