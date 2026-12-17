import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, Text, View } from 'react-native';

import { QrCode } from '@/components/QrCode';
import { Body, PrimaryButton, Screen, Small, TextButton } from '@/components/ui';
import { guestCode, qrPayload } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { color, font, space } from '@/theme';

export default function GuestQr() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, guests } = useStore();
  const { canWa, waUrl } = useGuestActions();
  const g = state.guests.find((x) => x.id === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;

  return (
    <Screen
      footer={
        g.sent ? <Text style={{ textAlign: 'center', fontFamily: font.medium, color: color.jade }}>Undangan terkirim</Text>
        : canWa ? (
          <PrimaryButton label="Kirim via WA" onPress={async () => {
            await Linking.openURL(waUrl(g, state.role, state.nameA, state.nameB));
            await guests.markSent(g.id).catch(() => {});
          }} />
        ) : <TextButton align="center" label="Isi nomor WA dulu" onPress={() => { router.back(); router.push({ pathname: '/guest/[id]', params: { id: g.id } }); }} />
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
function useGuestActions(): { canWa: any; waUrl: any; } {
  throw new Error('Function not implemented.');
}

