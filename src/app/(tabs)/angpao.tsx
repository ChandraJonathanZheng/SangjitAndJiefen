import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { TabHeader } from '@/components/TabHeader';
import { Field, H2, Screen, Section, Small } from '@/components/ui';
import { digitsOnly, rupiah } from '@/lib/format';
import { useStore } from '@/store/AppStore';
import { color, font, radius, space } from '@/theme';

// The envelopes are the one place solid red is used as a surface: it is the object itself.
function Envelope({ label, amount, flow, filled }: { label: string; amount: string; flow: string; filled: boolean }) {
  const fg = filled ? color.onZhu : color.ink;
  return (
    <View style={[styles.env, filled ? { backgroundColor: color.zhu } : { backgroundColor: color.rice, borderWidth: 1.5, borderColor: color.zhu }]}>
      <View style={[styles.flap, { borderBottomColor: filled ? color.onZhu : color.zhu }]} />
      <Text style={{ fontFamily: font.hanzi, fontSize: 18, color: filled ? color.onZhu : color.zhu, position: 'absolute', top: 34, alignSelf: 'center' }}>囍</Text>
      <Text style={{ fontFamily: font.medium, fontSize: 13, color: fg }}>{label}</Text>
      <Text style={{ fontFamily: font.semibold, fontSize: 15, color: fg }}>{amount}</Text>
      <Text style={{ fontFamily: font.body, fontSize: 12, color: fg }}>{flow}</Text>
    </View>
  );
}

export default function AngpaoTab() {
  const { state, update } = useStore();
  const digits = state.nominalSusu;
  const has4 = digits.includes('4');
  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      <Screen>
        <H2>Angpao</H2>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }}>
          <Envelope label="Uang susu" amount={rupiah(digits)} flow="Pria → Mama wanita" filled />
          <Envelope label="Uang pesta" amount="Rp 3.030.000" flow="Pria → Keluarga wanita" filled />
          <Envelope label="Pembawa baki" amount="6 × Rp 100.000" flow="Wanita → 6 pembawa" filled={false} />
        </ScrollView>
        <Section>
          <Field label="Cek nominal uang susu" value={digits} onChangeText={(v) => update({ nominalSusu: digitsOnly(v) })} keyboardType="number-pad" />
          <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.ink }}>{rupiah(digits)}</Text>
          <Text style={{ fontFamily: font.medium, fontSize: 14, color: !digits ? color.inkMuted : has4 ? color.amber : color.jade }}>
            {!digits ? 'Isi nominal dulu.' : has4 ? 'Ada angka 4. Coba Rp 8.888.000 atau Rp 9.999.000?' : 'Angka aman, tidak ada angka 4.'}
          </Text>
          <Small>Nominal sesuai kesepakatan keluarga.</Small>
        </Section>
        <Section label="Aturan uang pesta">
          <Small>Rp 3.030.000 dibawa → keluarga wanita ambil Rp 30.000, Rp 3.000.000 dikembalikan.</Small>
        </Section>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  env: { width: 132, height: 196, borderRadius: radius.seal, padding: 12, paddingTop: 70, justifyContent: 'flex-end', gap: 2, overflow: 'hidden' },
  flap: { position: 'absolute', left: -14, right: -14, top: -70, height: 116, borderBottomLeftRadius: 80, borderBottomRightRadius: 80, borderBottomWidth: 1.5 },
});
