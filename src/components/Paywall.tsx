import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { PrimaryButton, Screen, Small, Warn } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { color, font, radius, space, type } from '@/theme';

const COMPARE: [string, boolean][] = [
  ['Panduan adat & checklist', true],
  ['Rekomendasi tanggal & angpao', true],
  ['Venue & kapasitas', false],
  ['Daftar tamu & kirim via WA', false],
  ['Undangan digital per tamu + QR', false],
  ['Buku tamu (check-in hari H)', false],
];

const ic = { width: 40, height: 40, viewBox: '0 0 40 40', fill: 'none', stroke: color.zhu, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const FEATURES = [
  { title: 'Undangan personal', sub: 'Kirim ke tiap tamu lewat WhatsApp.', icon: <Svg {...ic}><Rect x={5} y={9} width={30} height={22} rx={3} /><Path d="M6 11l14 10 14-10" /></Svg> },
  { title: 'Check-in dengan QR', sub: 'Pindai QR untuk mencatat kehadiran.', icon: <Svg {...ic}><Path d="M6 13V8a2 2 0 0 1 2-2h5M27 6h5a2 2 0 0 1 2 2v5M34 27v5a2 2 0 0 1-2 2h-5M13 34H8a2 2 0 0 1-2-2v-5" /><Rect x={12} y={12} width={6} height={6} rx={1} /><Rect x={22} y={12} width={6} height={6} rx={1} /><Rect x={12} y={22} width={6} height={6} rx={1} /><Path d="M22 22h3v3M28 22v6h-6" /></Svg> },
  { title: 'Daftar tamu & kapasitas', sub: 'Sesuaikan jumlah tamu dengan kapasitas venue.', icon: <Svg {...ic}><Path d="M4 15L20 6l16 9" /><Path d="M7 14v20h26V14" /><Path d="M16 34v-9a4 4 0 0 1 8 0v9" /><Path d="M3 34h34" /></Svg> },
];

export function Paywall() {
  const { unlockPremium } = useStore();
  const [cmp, setCmp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const buy = async () => {
    setBusy(true);
    setError('');
    try {
      await unlockPremium();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<>{error ? <Warn>{error}</Warn> : null}<PrimaryButton label={busy ? 'Mengaktifkan…' : 'Aktifkan Premium'} disabled={busy} onPress={buy} /></>}>
      <Image source={require('../../assets/images/premium-envelope.png')} style={{ width: '100%', height: undefined, aspectRatio: 760 / 420 }} resizeMode="contain" accessibilityLabel="Amplop undangan merah dengan segel 囍 dan kode QR" />
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Text style={{ fontFamily: font.semibold, fontSize: 14, letterSpacing: 4, color: color.zhu }}>SANGJIT PREMIUM</Text>
        <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 30, lineHeight: 36, color: color.ink, textAlign: 'center' }}>Dari undangan sampai tamu datang</Text>
      </View>
      <View>
        {FEATURES.map((f, i) => (
          <View key={f.title} style={{ flexDirection: 'row', alignItems: 'center', gap: space.xl, paddingVertical: space.lg, borderBottomWidth: i < FEATURES.length - 1 ? 1 : 0, borderBottomColor: color.hairline }}>
            {f.icon}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: font.semibold, fontSize: 17, color: color.ink }}>{f.title}</Text>
              <Text style={[type.small, { fontSize: 15 }]}>{f.sub}</Text>
            </View>
          </View>
        ))}
      </View>
      <Pressable onPress={() => setCmp(!cmp)} accessibilityRole="button" accessibilityState={{ expanded: cmp }} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.medium, fontSize: 16, color: color.zhu }}>{`Bandingkan dengan versi gratis ${cmp ? '⌃' : '⌄'}`}</Text>
      </Pressable>
      {cmp ? (
        <View style={{ borderRadius: radius.panel, borderWidth: 1, borderColor: color.hairline, paddingHorizontal: space.lg, paddingVertical: space.sm }}>
          <View style={{ flexDirection: 'row', minHeight: 36, alignItems: 'center' }}>
            <View style={{ flex: 1 }} />
            <Text style={[type.label, { width: 64, textAlign: 'center', fontSize: 13 }]}>Gratis</Text>
            <Text style={[type.label, { width: 64, textAlign: 'center', fontSize: 13, color: color.zhu }]}>Premium</Text>
          </View>
          {COMPARE.map(([label, free]) => (
            <View key={label} style={{ flexDirection: 'row', minHeight: 44, alignItems: 'center', borderTopWidth: 1, borderTopColor: color.hairline }}>
              <Text style={[type.body, { flex: 1, fontSize: 15 }]}>{label}</Text>
              <Text style={{ width: 64, textAlign: 'center', fontFamily: font.semibold, color: free ? color.jade : color.inkMuted }}>{free ? 'Ada' : '—'}</Text>
              <Text style={{ width: 64, textAlign: 'center', fontFamily: font.semibold, color: color.jade }}>Ada</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ gap: 4, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: color.hairline }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <Text style={{ fontFamily: font.display, fontSize: 34, color: color.ink }}>Rp199.000</Text>
          <View style={{ width: 1, height: 32, backgroundColor: color.lineStrong }} />
          <Text style={[type.body, { color: color.inkMuted }]}>Sekali bayar</Text>
        </View>
        <Small>Untuk satu pernikahan, bisa dipakai berdua.</Small>
      </View>
      <Small>Prototipe: tombol di bawah langsung membuka Premium tanpa pembayaran (hanya di server development). Versi rilis memakai In-App Purchase.</Small>
    </Screen>
  );
}
