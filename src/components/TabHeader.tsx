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
    <View style={{ paddingTop: insets.top + 4, paddingBottom: 8, paddingLeft: space.page, paddingRight: space.md, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: color.hairline, backgroundColor: color.paper }}>
      <Text style={{ fontFamily: font.display, fontSize: 20, color: color.ink, flex: 1 }} numberOfLines={1}>{headerLine(state)}</Text>
      <Pressable onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Akun" hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.medium, fontSize: 15, color: color.zhu }}>Akun</Text>
      </Pressable>
    </View>
  );
}
