import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Switch, Text, View } from 'react-native';

import { Body, H2, PrimaryButton, Screen, Section, SelectField, Small, TextButton, Title } from '@/components/ui';
import { SHIO } from '@/data/shio';
import { fmtDay, fromIso, isoDate, lunarOf } from '@/lib/format';
import { useStore } from '@/store/AppStore';
import { PARENT_LABELS } from '@/store/selectors';
import type { ParentId } from '@/store/types';
import { color, space, type } from '@/theme';

export default function ShioScreen() {
  const { state, update } = useStore();
  const [date, setDate] = useState<Date>(state.sangjitDate ? fromIso(state.sangjitDate) : fromIso('2027-03-13'));
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);

  const setParent = (id: ParentId, patch: Partial<(typeof state.parents)[ParentId]>) =>
    update((s) => ({ parents: { ...s.parents, [id]: { ...s.parents[id], ...patch } } }));

  const useDate = () => {
    update({ sangjitDate: isoDate(date), sangjitDatePick: 'custom', onboarded: true });
    router.replace('/(tabs)/sangjit');
  };
  const helpMe = () => {
    update({ sangjitDate: null, sangjitDatePick: null, onboarded: true });
    router.replace('/(tabs)/tanggal');
  };

  return (
    <Screen>
      <Title>Shio keluarga</Title>

      <Section label="Shio kalian">
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <SelectField label={state.nameA || 'Pria'} value={state.shioA} options={SHIO} onChange={(v) => update({ shioA: v })} />
          <SelectField label={state.nameB || 'Wanita'} value={state.shioB} options={SHIO} onChange={(v) => update({ shioB: v })} />
        </View>
        <Small>Shio dihitung dari tahun Imlek, bukan 1 Januari.</Small>
      </Section>

      <Section label="Shio orang tua">
        {(Object.keys(PARENT_LABELS) as ParentId[]).map((id) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md }}>
            <SelectField label={PARENT_LABELS[id]} value={state.parents[id].shio} options={SHIO} onChange={(v) => setParent(id, { shio: v })} />
            <View style={{ alignItems: 'center', gap: 2, paddingBottom: 4 }}>
              <Text style={type.caption}>Sudah meninggal</Text>
              <Switch
                value={state.parents[id].dead}
                onValueChange={(v) => setParent(id, { dead: v })}
                trackColor={{ true: color.inkMuted, false: color.hairline }}
                accessibilityLabel={`${PARENT_LABELS[id]} sudah meninggal`}
              />
            </View>
          </View>
        ))}
        <Small>Ikut dicek saat memilih tanggal. Orang tua yang sudah meninggal tidak dihitung.</Small>
      </Section>

      <Section>
        <H2>Tanggal sangjit sudah ada?</H2>
        {Platform.OS === 'ios' ? (
          <DateTimePicker value={date} mode="date" display="compact" locale="id-ID" accentColor={color.zhu} onChange={(_, d) => d && setDate(d)} style={{ alignSelf: 'flex-start' }} />
        ) : (
          <>
            <Pressable onPress={() => setShowAndroidPicker(true)} accessibilityRole="button" style={{ minHeight: 46, justifyContent: 'center' }}>
              <Text style={type.bodyMedium}>{fmtDay(date)}</Text>
            </Pressable>
            {showAndroidPicker ? (
              <DateTimePicker value={date} mode="date" onChange={(_, d) => { setShowAndroidPicker(false); if (d) setDate(d); }} />
            ) : null}
          </>
        )}
        <Small>{lunarOf(date)}</Small>
        <PrimaryButton label="Sudah, pakai tanggal ini" onPress={useDate} />
        <TextButton label="Belum, bantu pilihkan" onPress={helpMe} />
        <Body muted style={{ fontSize: 14 }}>Rekomendasi dari Tong Shu, dicek dengan shio kalian dan orang tua.</Body>
      </Section>
    </Screen>
  );
}
