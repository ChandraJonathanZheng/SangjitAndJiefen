import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Text, View } from 'react-native';

import { QrCode } from '@/components/QrCode';
import { Body, PrimaryButton, Screen, Small, TextButton } from '@/components/ui';
import { guestCode, qrPayload, waNumber, waUrl } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { color, font, space } from '@/theme';

export default function GuestQr() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update } = useStore();
  const g = state.guests.find((x) => String(x.id) === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;
  const canWa = !g.sent && !!waNumber(g.wa);

  return (
    <Screen
      footer={
        g.sent ? <Text style={{ textAlign: 'center', fontFamily: font.medium, color: color.jade }}>Undangan terkirim</Text>
        : canWa ? (
          <PrimaryButton label="Kirim via WA" onPress={async () => {
            await Linking.openURL(waUrl(g, state.role, state.nameA, state.nameB));
            update((s) => ({ guests: s.guests.map((x) => (x.id === g.id ? { ...x, sent: true } : x)) }));
          }} />
        ) : <TextButton align="center" label="Isi nomor WA dulu" onPress={() => { router.back(); router.push({ pathname: '/guest/[id]', params: { id: String(g.id) } }); }} />
      }
    >
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Text style={{ fontFamily: font.display, fontSize: 24, color: color.ink }}>{g.name}</Text>
        <Small>{`Pihak ${g.side} · ${g.pax} orang`}</Small>
        <QrCode value={qrPayload(g)} size={220} label={`QR code tamu ${guestCode(g)}`} />
        <Text style={{ fontFamily: font.semibold, fontSize: 18, letterSpacing: 2, color: color.ink }}>{guestCode(g)}</Text>
        <Small>Tunjukkan di meja penerima tamu.</Small>
      </View>
    </Screen>
  );
}
