import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { TabHeader } from '@/components/TabHeader';
import { Body, H2, List, Screen, Section, Small, TextButton, Warn } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { rankedDates, sangjitDay } from '@/store/selectors';
import { color, font, space, type } from '@/theme';

const RANK = ['一', '二', '三'];

export default function TanggalTab() {
  const { state, update } = useStore();
  const day = sangjitDay(state);

  if (day) {
    // A sangjit date is fixed once chosen; families plan around it.
    return (
      <View style={{ flex: 1 }}>
        <TabHeader />
        <Screen>
          <H2>Info acara sangjit</H2>
          <View style={{ gap: 2 }}>
            <Text style={{ fontFamily: font.display, fontSize: 26, lineHeight: 32, color: color.ink }}>{day.label}</Text>
            <Small>{day.lunar}</Small>
          </View>
          <Section label="Tempat">
            <Body>Rumah keluarga wanita</Body>
          </Section>
          <Small>Tanggal sangjit sudah ditetapkan. Untuk menggantinya, ubah dari data pasangan.</Small>
          <TextButton label="Ubah data pasangan" onPress={() => router.push('/onboarding/shio')} />
        </Screen>
      </View>
    );
  }

  const dates = rankedDates(state);
  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen>
        <H2>Rekomendasi tanggal</H2>
        <Small>{`Mar–Apr 2027 · Sabtu atau Minggu · ${state.shioA} + ${state.shioB}`}</Small>
        <List>
          {dates.map((d, i) => (
            <View key={d.id} style={{ flexDirection: 'row', gap: space.md, paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
              <Text style={{ fontFamily: font.hanzi, fontSize: 24, color: d.warn ? color.inkMuted : color.zhu, width: 32 }}>{RANK[i]}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={type.bodyMedium}>{d.day}</Text>
                <Small>{d.lunar}</Small>
                <Small>{d.warn ? d.tong : `${d.tong} · tidak ciong dengan shio kalian dan orang tua`}</Small>
                {d.warn ? <Warn>{d.warn}</Warn> : null}
                <TextButton label="Tetapkan tanggal ini" onPress={() => update({ sangjitDate: d.iso, sangjitDatePick: d.id })} />
              </View>
            </View>
          ))}
        </List>
        <Small>Data Tong Shu di prototipe ini masih contoh.</Small>
      </Screen>
    </View>
  );
}
