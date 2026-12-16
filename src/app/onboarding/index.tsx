import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Field, Hanzi, List, PrimaryButton, Screen, Title } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import type { Role } from '@/store/types';
import { color, font, space, type } from '@/theme';

const ROLES: { id: Role; hz: string; label: string; sub: string }[] = [
  { id: 'pria', hz: '男方', label: 'Pihak pria', sub: 'Menyiapkan seserahan dan angpao' },
  { id: 'wanita', hz: '女方', label: 'Pihak wanita', sub: 'Menyiapkan balasan dan menerima tamu' },
];

export default function RoleScreen() {
  const { state, update } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: color.paper }}>
      <Screen footer={<PrimaryButton label="Lanjut" disabled={!state.nameA.trim() || !state.nameB.trim()} onPress={() => router.push('/onboarding/shio')} />}>
        <View style={{ gap: space.sm, marginTop: space.xxl }}>
          <Hanzi style={{ fontSize: 40 }}>囍</Hanzi>
          <Title>Kamu dari pihak mana?</Title>
          <Body muted>Checklist sangjit berbeda untuk tiap pihak.</Body>
        </View>
        <List>
          {ROLES.map((r) => {
            const on = state.role === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => update({ role: r.id })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: color.hairline }}
              >
                <Text style={{ fontFamily: font.hanzi, fontSize: 22, color: on ? color.zhu : color.inkMuted, width: 48 }}>{r.hz}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyMedium}>{r.label}</Text>
                  <Text style={type.small}>{r.sub}</Text>
                </View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: on ? color.zhu : '#cdbfa8', alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.zhu }} /> : null}
                </View>
              </Pressable>
            );
          })}
        </List>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <View style={{ flex: 1 }}><Field label="Nama mempelai pria" value={state.nameA} onChangeText={(v) => update({ nameA: v })} autoCapitalize="words" /></View>
          <View style={{ flex: 1 }}><Field label="Nama mempelai wanita" value={state.nameB} onChangeText={(v) => update({ nameB: v })} autoCapitalize="words" /></View>
        </View>
      </Screen>
    </View>
  );
}
