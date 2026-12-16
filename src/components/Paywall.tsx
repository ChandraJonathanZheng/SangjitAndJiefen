import { Text, View } from 'react-native';

import { Body, PrimaryButton, Screen, Small, Title } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { color, font, space, type } from '@/theme';

const ROWS: [string, boolean][] = [
  ['Panduan adat & checklist', true],
  ['Rekomendasi tanggal & angpao', true],
  ['Venue & kapasitas', false],
  ['Daftar tamu & kirim via WA', false],
  ['Undangan digital per tamu + QR', false],
  ['Buku tamu (check-in hari H)', false],
];

export function Paywall() {
  const { update } = useStore();
  return (
    <Screen footer={<PrimaryButton label="Buka Premium" onPress={() => update({ premium: true })} />}>
      <Title>Resepsi</Title>
      <Body>Atur venue, kirim undangan ke tiap tamu, lalu catat kehadiran dengan QR di hari H.</Body>
      <View style={{ borderTopWidth: 1, borderTopColor: color.hairline }}>
        <View style={{ flexDirection: 'row', minHeight: 36, alignItems: 'center' }}>
          <View style={{ flex: 1 }} />
          <Text style={[type.label, { width: 72, textAlign: 'center' }]}>Gratis</Text>
          <Text style={[type.label, { width: 72, textAlign: 'center', color: color.zhu }]}>Premium</Text>
        </View>
        {ROWS.map(([label, free]) => (
          <View key={label} style={{ flexDirection: 'row', minHeight: 44, alignItems: 'center', borderTopWidth: 1, borderTopColor: color.hairline }}>
            <Text style={[type.body, { flex: 1, fontSize: 15 }]}>{label}</Text>
            <Text style={{ width: 72, textAlign: 'center', fontFamily: font.medium, color: free ? color.jade : color.inkMuted }}>{free ? 'Ada' : '—'}</Text>
            <Text style={{ width: 72, textAlign: 'center', fontFamily: font.medium, color: color.jade }}>Ada</Text>
          </View>
        ))}
      </View>
      <View style={{ gap: 2, marginTop: space.sm }}>
        <Text style={{ fontFamily: font.display, fontSize: 28, color: color.ink }}>Rp199.000</Text>
        <Small>Sekali bayar untuk satu pernikahan. Berlaku untuk kedua mempelai.</Small>
      </View>
      <Small>Prototipe: tombol di bawah langsung membuka Premium tanpa pembayaran. Versi rilis memakai In-App Purchase.</Small>
    </Screen>
  );
}
