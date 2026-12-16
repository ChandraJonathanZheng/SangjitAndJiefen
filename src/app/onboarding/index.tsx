import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Field, PrimaryButton, Screen, TextButton, Warn } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import type { Role } from '@/store/types';
import { color, font, radius, space, type } from '@/theme';

const ROLES: { id: Role; hz: string; label: string; sub: string }[] = [
  { id: 'pria', hz: '男方', label: 'Mempelai pria', sub: 'Checklist seserahan dari pihak pria' },
  { id: 'wanita', hz: '女方', label: 'Mempelai wanita', sub: 'Checklist balasan dari pihak wanita' },
];

// First run: pick a side and names, which creates the couple's shared "Rumah Pernikahan".
export default function RoleScreen() {
  const { createSpace } = useStore();
  const insets = useSafeAreaInsets();
  const [role, setRole] = useState<Role>('pria');
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const next = async () => {
    setBusy(true);
    setError('');
    try {
      await createSpace(role, { nameA: nameA.trim(), nameB: nameB.trim() });
      router.replace('/onboarding/shio');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: color.paper }}>
      <Screen
        footer={
          <>
            {error ? <Warn>{error}</Warn> : null}
            <PrimaryButton label={busy ? 'Menyiapkan…' : 'Lanjut'} disabled={busy || !nameA.trim() || !nameB.trim()} onPress={next} />
            <TextButton align="center" label="Punya kode dari pasangan? Gabung" onPress={() => router.push('/onboarding/join')} />
          </>
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xl }}>
          <Image source={require('../../../assets/images/seal.png')} style={{ width: 44, height: 44 }} accessibilityIgnoresInvertColors />
          <Text style={{ fontFamily: font.display, fontSize: 24, color: color.ink }}>Sangjit</Text>
        </View>
        <View style={{ gap: space.sm, marginTop: space.lg }}>
          <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 36, lineHeight: 42, color: color.ink }}>Kamu siapa di pernikahan ini?</Text>
          <Body muted>Checklist dibagi per pihak. Pasanganmu bisa gabung nanti lewat kode.</Body>
        </View>
        <View style={{ gap: space.md }} accessibilityRole="radiogroup">
          {ROLES.map((r) => {
            const on = role === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => setRole(r.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.lg, borderRadius: radius.panel, borderWidth: on ? 1.5 : 1, borderColor: on ? color.zhu : color.hairline, backgroundColor: color.paper }}
              >
                <View style={{ width: 48, height: 48, borderRadius: radius.control, backgroundColor: r.id === 'pria' ? color.sand : color.zhuTint, borderWidth: 1, borderColor: color.hairline, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: font.hanzi, fontSize: 18, color: r.id === 'pria' ? color.ink : color.zhu }}>{r.hz}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[type.bodyMedium, { fontFamily: font.semibold, fontSize: 18 }]}>{r.label}</Text>
                  <Text style={type.small}>{r.sub}</Text>
                </View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: on ? color.zhu : color.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.zhu }} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <View style={{ flex: 1 }}><Field label="Nama pria" value={nameA} onChangeText={setNameA} autoCapitalize="words" /></View>
          <View style={{ flex: 1 }}><Field label="Nama wanita" value={nameB} onChangeText={setNameB} autoCapitalize="words" /></View>
        </View>
      </Screen>
    </View>
  );
}
