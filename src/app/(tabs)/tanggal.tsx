import { useState } from 'react';
import { Image, Modal, Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { TabHeader } from '@/components/TabHeader';
import { Field, H2, List, PrimaryButton, Screen, Small, TextButton, Warn } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { rankedDates, sangjitDay } from '@/store/selectors';
import type { TimelineItem } from '@/store/types';
import { color, font, radius, space, type } from '@/theme';

const RANK = ['一', '二', '三'];

function InfoEdit({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { state, update } = useStore();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(35,27,23,0.3)', justifyContent: 'center', padding: space.xl }}>
        <View accessibilityViewIsModal style={{ backgroundColor: color.rice, borderRadius: radius.sheet, padding: space.xl, gap: space.md, borderWidth: 1, borderColor: color.hairline }}>
          <Text accessibilityRole="header" style={type.h2}>Info acara</Text>
          <Field label="Jam mulai" value={state.jam} onChangeText={(v) => update({ jam: v })} placeholder="10.00" keyboardType="numbers-and-punctuation" />
          <Field label="Lokasi" value={state.lokasi} onChangeText={(v) => update({ lokasi: v })} />
          <Field label="Alamat" value={state.alamat} onChangeText={(v) => update({ alamat: v })} multiline />
          <PrimaryButton label="Selesai" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function Timeline() {
  const { state, update } = useStore();
  const [edit, setEdit] = useState(false);
  const setItem = (i: number, patch: Partial<TimelineItem>) => update((s) => ({ sjTl: s.sjTl.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: space.md }}>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 28, lineHeight: 34, color: color.ink }}>Timeline Sangjit</Text>
        <TextButton label={edit ? 'Selesai' : 'Ubah'} onPress={() => setEdit(!edit)} />
      </View>
      {state.sjTl.map((t, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
          {edit ? (
            <TextInput value={t.t} onChangeText={(v) => setItem(i, { t: v })} accessibilityLabel="Jam" keyboardType="numbers-and-punctuation" style={{ width: 60, height: 38, paddingHorizontal: 6, borderRadius: 8, borderWidth: 1, borderColor: color.lineStrong, backgroundColor: color.rice, fontFamily: font.body, fontSize: 15, color: color.ink }} />
          ) : (
            <Text style={{ width: 60, fontFamily: font.semibold, fontSize: 17, color: color.ink, fontVariant: ['tabular-nums'] }}>{t.t}</Text>
          )}
          <View style={{ width: 28, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', width: 2, backgroundColor: color.zhuTint, top: i === 0 ? '50%' : 0, bottom: i === state.sjTl.length - 1 ? '50%' : 0 }} />
            <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: color.zhu, backgroundColor: color.paper }} />
          </View>
          {edit ? (
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: space.sm }}>
              <TextInput value={t.name} onChangeText={(v) => setItem(i, { name: v })} accessibilityLabel="Kegiatan" style={{ flex: 1, height: 38, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: color.lineStrong, backgroundColor: color.rice, fontFamily: font.body, fontSize: 15, color: color.ink }} />
              <Pressable onPress={() => update((s) => ({ sjTl: s.sjTl.filter((_, j) => j !== i) }))} accessibilityRole="button" accessibilityLabel={`Hapus ${t.name || 'kegiatan'}`} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 22, color: color.inkMuted }}>×</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={[type.body, { flex: 1, paddingLeft: space.md, fontSize: 17 }]}>{t.name}</Text>
          )}
        </View>
      ))}
      <TextButton label="+ Tambah kegiatan" onPress={() => { update((s) => ({ sjTl: [...s.sjTl, { t: '', name: '' }] })); setEdit(true); }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: color.hairline }}>
        <Svg width={26} height={22} viewBox="0 0 26 22" fill="none" stroke={color.inkMuted} strokeWidth={1.5}>
          <Circle cx={9} cy={7} r={3.5} /><Path d="M2 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5" /><Circle cx={18} cy={6} r={3} /><Path d="M17 12.5c4 0 7 2 7 6" />
        </Svg>
        <Small>Dibagikan ke semua anggota Rumah Pernikahan.</Small>
      </View>
    </View>
  );
}

export default function TanggalTab() {
  const { state, update } = useStore();
  const [editInfo, setEditInfo] = useState(false);
  const day = sangjitDay(state);

  if (day) {
    return (
      <View style={{ flex: 1 }}>
        <TabHeader />
        <Screen>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Text accessibilityRole="header" style={{ flex: 1, paddingTop: space.md, fontFamily: font.display, fontSize: 34, lineHeight: 40, color: color.ink }}>Acara Sangjit</Text>
            <Image source={require('../../../assets/images/sangjit-gifts.png')} style={{ width: 140, height: 140, marginRight: -8 }} accessibilityIgnoresInvertColors />
          </View>
          <View style={{ gap: 2, marginTop: -space.md }}>
            <Text style={{ fontFamily: font.semibold, fontSize: 20, color: color.ink }}>{day.label}</Text>
            <Small>{day.lunar}</Small>
          </View>
          <List>
            <Pressable onPress={() => setEditInfo(true)} accessibilityRole="button" accessibilityLabel={`Mulai ${state.jam}. Ubah info acara`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 60, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color.zhu} strokeWidth={1.7} strokeLinecap="round"><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3.5 2" /></Svg>
              <Text style={{ fontFamily: font.semibold, fontSize: 17, color: color.ink }}>{`Mulai ${state.jam}`}</Text>
              <Text style={[type.small, { marginLeft: 'auto' }]}>Jam baik 09.00–11.00</Text>
            </Pressable>
            <Pressable onPress={() => setEditInfo(true)} accessibilityRole="button" accessibilityLabel={`${state.lokasi}. Ubah info acara`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color.zhu} strokeWidth={1.7} strokeLinejoin="round"><Path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><Circle cx={12} cy={10} r={2.4} /></Svg>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: font.semibold, fontSize: 17, color: color.ink }}>{state.lokasi || 'Lokasi belum diisi'}</Text>
                {state.alamat ? <Small>{state.alamat}</Small> : <Text style={{ fontFamily: font.body, fontSize: 15, color: color.zhu }}>Lengkapi alamat ›</Text>}
              </View>
            </Pressable>
          </List>
          <Timeline />
          <InfoEdit visible={editInfo} onClose={() => setEditInfo(false)} />
        </Screen>
      </View>
    );
  }

  const dates = rankedDates(state);
  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen>
        <H2>Tanggal baik sangjit</H2>
        <Small>{`Mar–Apr 2027 · Sabtu atau Minggu · ${state.shioA} + ${state.shioB}`}</Small>
        <List>
          {dates.map((d, i) => (
            <View key={d.id} style={{ flexDirection: 'row', gap: space.md, paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              <Text style={{ fontFamily: font.hanzi, fontSize: 24, color: d.warn ? color.inkMuted : color.zhu, width: 32 }}>{RANK[i]}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: font.display, fontSize: 20, color: color.ink }}>{d.day}</Text>
                <Small>{d.lunar}</Small>
                {d.warn ? <Warn>{d.warn}</Warn> : <Text style={{ fontFamily: font.semibold, fontSize: 14, color: color.jade }}>{`${d.tong} · tidak ciong`}</Text>}
                <TextButton label="Tetapkan tanggal ini" onPress={() => update({ sangjitDate: d.iso, sangjitDatePick: d.id })} />
              </View>
            </View>
          ))}
        </List>
        <Small>Rekomendasi umum, bukan ramalan. Konfirmasi ke sinshe atau orang tua.</Small>
      </Screen>
    </View>
  );
}
