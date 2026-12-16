import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { QrCode } from '@/components/QrCode';
import { Body, PrimaryButton, Screen, Small } from '@/components/ui';
import { useGuestActions } from '@/lib/useGuestActions';
import { guestCode, qrPayload } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { color, font, space } from '@/theme';

export default function GuestQr() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const { send } = useGuestActions();
  const g = state.guests.find((x) => String(x.id) === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;

  return (
    <Screen
      footer={
        g.sent ? <Text style={{ textAlign: 'center', fontFamily: font.medium, color: color.jade }}>Undangan terkirim</Text>
        : <PrimaryButton icon="send" label="Kirim via WA" onPress={() => send(g)} />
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
