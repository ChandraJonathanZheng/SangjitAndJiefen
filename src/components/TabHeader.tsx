import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/store/AppStore';
import { headerLine } from '@/store/selectors';
import { color, font, space } from '@/theme';

export function TabHeader() {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 4, paddingBottom: 8, paddingHorizontal: space.md, flexDirection: 'row', alignItems: 'center', gap: 4, borderBottomWidth: 1, borderBottomColor: color.hairline, backgroundColor: color.paper }}>
      <Pressable onPress={() => router.push('/onboarding/shio')} accessibilityRole="button" accessibilityLabel="Ubah data pasangan" hitSlop={8} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: color.zhu, fontSize: 26, lineHeight: 28 }}>‹</Text>
      </Pressable>
      <Text style={{ fontFamily: font.display, fontSize: 20, color: color.ink, flexShrink: 1 }} numberOfLines={1}>{headerLine(state)}</Text>
    </View>
  );
}
