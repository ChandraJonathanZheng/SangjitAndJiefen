import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { useStore } from '@/store/AppStore';
import { headerLine } from '@/store/selectors';
import { color, font, space } from '@/theme';

// With a title the header names the tab (囍 Resepsi); without one it shows the wedding's progress line.
export function TabHeader({ title }: { title?: string }) {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 4, backgroundColor: color.paper }}>
      <View style={{ marginHorizontal: space.page, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
        {title ? (
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontFamily: font.hanzi, fontSize: 30, lineHeight: 38, color: color.zhu }} accessibilityElementsHidden importantForAccessibility="no">囍</Text>
            <Text style={{ fontFamily: font.medium, fontSize: 17, color: color.zhu }}>{title}</Text>
          </View>
        ) : (
          <Text style={{ fontFamily: font.display, fontSize: 20, color: color.ink, flex: 1 }} numberOfLines={1}>{headerLine(state)}</Text>
        )}
        <Pressable onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Akun" hitSlop={8} style={{ minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Icon name="user" size={28} color={color.ink} />
        </Pressable>
      </View>
    </View>
  );
}
