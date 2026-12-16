import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Platform, Pressable, Switch, Text, View } from 'react-native';

import { ShioPic } from '@/components/ShioPic';
import { Body, PrimaryButton, Screen, Segmented, SelectField, Small, Title } from '@/components/ui';
import { SHIO, type Shio } from '@/data/shio';
import { fmtDay, fromIso, isoDate, lunarOf } from '@/lib/format';
import { useStore } from '@/store/AppStore';
import { PARENT_LABELS } from '@/store/selectors';
import type { ParentId } from '@/store/types';
import { color, font, radius, space, type } from '@/theme';

type Group = 'pair' | 'pria' | 'wanita';
type Slot = { label: string; shio: Shio; set: (v: Shio) => void; parent?: ParentId };

export default function ShioScreen() {
  const { state, update } = useStore();
  const [open, setOpen] = useState<Group | null>(null);
  const [mode, setMode] = useState<'own' | 'reco'>('own');
  const [date, setDate] = useState<Date>(state.sangjitDate ? fromIso(state.sangjitDate) : fromIso('2027-03-13'));
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);

  const setParent = (id: ParentId, patch: Partial<(typeof state.parents)[ParentId]>) =>
    update((s) => ({ parents: { ...s.parents, [id]: { ...s.parents[id], ...patch } } }));
  const parentSlot = (id: ParentId): Slot => ({ label: PARENT_LABELS[id], shio: state.parents[id].shio, set: (v) => setParent(id, { shio: v }), parent: id });

  const groups: Record<Group, { title: string; slots: Slot[] }> = {
    pair: {
      title: 'Pasangan',
      slots: [
        { label: state.nameA || 'Pria', shio: state.shioA, set: (v) => update({ shioA: v }) },
        { label: state.nameB || 'Wanita', shio: state.shioB, set: (v) => update({ shioB: v }) },
      ],
    },
    pria: { title: 'Orang tua pria', slots: [parentSlot('ap'), parentSlot('ip')] },
    wanita: { title: 'Orang tua wanita', slots: [parentSlot('aw'), parentSlot('iw')] },
  };

  const useDate = () => {
    update({ sangjitDate: isoDate(date), sangjitDatePick: 'custom', onboarded: true });
    router.replace('/(tabs)/tanggal');
  };
  const helpMe = () => {
    update({ sangjitDate: null, sangjitDatePick: null, onboarded: true });
    router.replace('/(tabs)/tanggal');
  };

  const g = open ? groups[open] : null;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View style={{ gap: 4, flex: 1 }}>
          <Title>Shio keluarga</Title>
          <Body muted>Shio mengikuti pergantian tahun Imlek.</Body>
        </View>
        <Text style={{ fontFamily: font.hanzi, fontSize: 36, color: color.zhu }} accessibilityElementsHidden importantForAccessibility="no">囍</Text>
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: color.hairline }}>
        {(Object.keys(groups) as Group[]).map((k) => {
          const gr = groups[k];
          return (
            <Pressable
              key={k}
              onPress={() => setOpen(k)}
              accessibilityRole="button"
              accessibilityLabel={`${gr.title}: ${gr.slots.map((s) => `${s.label} ${s.shio}`).join(', ')}. Ubah`}
              style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.hairline }, pressed && { opacity: 0.6 }]}
            >
              <View style={{ flexDirection: 'row', gap: 4, width: 120 }}>
                {gr.slots.map((s) => <ShioPic key={s.label} shio={s.shio} size={56} dim={!!s.parent && state.parents[s.parent].dead} />)}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.bodyMedium, { fontFamily: font.semibold, fontSize: 18 }]}>{gr.title}</Text>
                <Text style={type.small}>{gr.slots.map((s) => `${s.label} · ${s.shio}`).join('\n')}</Text>
              </View>
              <Text style={{ color: color.ink, fontSize: 22 }}>›</Text>
            </Pressable>
          );
        })}
      </View>
      <Small>Orang tua yang sudah meninggal tidak disertakan dalam cek ciong.</Small>

      <Text accessibilityRole="header" style={{ fontFamily: font.semibold, fontSize: 22, color: color.ink, marginTop: space.md }}>Tanggal Sangjit</Text>
      <Segmented value={mode} options={[{ id: 'own', label: 'Pilih sendiri' }, { id: 'reco', label: 'Rekomendasi' }]} onChange={setMode} />
      {mode === 'own' ? (
        <View style={{ gap: space.md }}>
          {Platform.OS === 'ios' ? (
            <DateTimePicker value={date} mode="date" display="compact" locale="id-ID" accentColor={color.zhu} onChange={(_, d) => d && setDate(d)} style={{ alignSelf: 'flex-start' }} />
          ) : (
            <>
              <Pressable onPress={() => setShowAndroidPicker(true)} accessibilityRole="button" accessibilityLabel={`Tanggal sangjit ${fmtDay(date)}. Ubah`} style={{ minHeight: 56, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: color.hairline }}>
                <Text style={type.bodyMedium}>{fmtDay(date)}</Text>
              </Pressable>
              {showAndroidPicker ? <DateTimePicker value={date} mode="date" onChange={(_, d) => { setShowAndroidPicker(false); if (d) setDate(d); }} /> : null}
            </>
          )}
          <Small>{lunarOf(date)}</Small>
          <PrimaryButton label="Pakai tanggal ini" onPress={useDate} />
        </View>
      ) : (
        <View style={{ gap: space.md }}>
          <Body muted>Kami pilihkan tanggal baik dari Tong Shu, lalu dicek ciong dengan shio kalian dan orang tua.</Body>
          <PrimaryButton label="Lihat rekomendasi" onPress={helpMe} />
        </View>
      )}

      <Modal visible={!!g} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(35,27,23,0.3)', justifyContent: 'center', padding: space.xl }}>
          {g ? (
            <View accessibilityViewIsModal style={{ backgroundColor: color.rice, borderRadius: radius.sheet, padding: space.xl, gap: space.lg, borderWidth: 1, borderColor: color.hairline }}>
              <Text accessibilityRole="header" style={type.h2}>{g.title}</Text>
              {g.slots.map((s) => (
                <View key={s.label} style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row' }}>
                    <SelectField label={s.label} value={s.shio} options={SHIO} onChange={s.set} />
                  </View>
                  {s.parent ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 }}>
                      <Text style={type.small}>Sudah meninggal</Text>
                      <Switch
                        value={state.parents[s.parent].dead}
                        onValueChange={(v) => setParent(s.parent!, { dead: v })}
                        trackColor={{ true: color.inkMuted, false: color.hairline }}
                        accessibilityLabel={`${s.label} sudah meninggal`}
                      />
                    </View>
                  ) : null}
                </View>
              ))}
              <PrimaryButton label="Selesai" onPress={() => setOpen(null)} />
            </View>
          ) : null}
        </View>
      </Modal>
    </Screen>
  );
}
