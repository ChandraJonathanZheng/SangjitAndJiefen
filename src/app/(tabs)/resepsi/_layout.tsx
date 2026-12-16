import { Stack } from 'expo-router';

import { headerOptions } from '../../_layout';

export default function ResepsiLayout() {
  return (
    <Stack screenOptions={headerOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="venue" options={{ title: 'Venue resepsi' }} />
      <Stack.Screen name="editor" options={{ title: 'Atur undangan' }} />
      <Stack.Screen name="preview" options={{ title: 'Pratinjau' }} />
    </Stack>
  );
}
