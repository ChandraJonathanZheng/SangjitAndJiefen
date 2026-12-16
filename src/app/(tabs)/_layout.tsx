import { Tabs } from 'expo-router';
import { Text, View, type ColorValue } from 'react-native';

import { useStore } from '@/store/AppStore';
import { color, font } from '@/theme';

// Tab "icons" are the Chinese names of each step, set in a serif, not pictographs.
function TabGlyph({ glyph, color: c }: { glyph: string; color: ColorValue }) {
  // Wider than the navigator's icon box, which would break two characters over two lines.
  return (
    <View style={{ width: 56, alignItems: 'center' }}>
      <Text numberOfLines={1} style={{ fontFamily: font.hanzi, fontSize: 19, lineHeight: 24, color: c }} accessibilityElementsHidden>{glyph}</Text>
    </View>
  );
}
const hz = (glyph: string) => function TabIcon({ color: c }: { color: ColorValue }) {
  return <TabGlyph glyph={glyph} color={c} />;
};

export default function TabsLayout() {
  const { state } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.zhu,
        tabBarInactiveTintColor: color.ink,
        tabBarStyle: { backgroundColor: color.rice, borderTopColor: color.hairline },
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 },
        sceneStyle: { backgroundColor: color.paper },
      }}
    >
      <Tabs.Screen name="sangjit" options={{ title: 'Sangjit', tabBarIcon: hz('送日') }} />
      <Tabs.Screen name="tanggal" options={{ title: 'Tanggal', tabBarIcon: hz('擇日') }} />
      <Tabs.Screen name="angpao" options={{ title: 'Angpao', tabBarIcon: hz('紅包') }} />
      <Tabs.Screen
        name="nikah"
        options={{ title: 'Pernikahan', tabBarIcon: hz('囍'), tabBarInactiveTintColor: state.sangjitDone ? color.ink : color.inkMuted }}
      />
      <Tabs.Screen name="resepsi" options={{ title: 'Resepsi', tabBarIcon: hz('宴客') }} />
    </Tabs>
  );
}
