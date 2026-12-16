import { router } from 'expo-router';
import { Alert, Linking } from 'react-native';

import { nowHHMM } from '@/lib/format';
import { waNumber, waUrl } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import type { Guest } from '@/store/types';

// What can be done to a guest, shared by the list, the QR screen, the form and the scanner.
export function useGuestActions() {
  const { state, update } = useStore();
  const patch = (id: number, p: Partial<Guest>) =>
    update((s) => ({ guests: s.guests.map((x) => (x.id === id ? { ...x, ...p } : x)) }));

  // Opens WhatsApp with the invitation, or the form first when there is no usable number yet.
  const send = async (g: Guest) => {
    if (!waNumber(g.wa)) {
      router.push({ pathname: '/guest/[id]', params: { id: String(g.id), kirim: '1' } });
      return false;
    }
    try {
      await Linking.openURL(waUrl(g, state.role, state.nameA, state.nameB));
    } catch {
      Alert.alert('WhatsApp tidak bisa dibuka', 'Undangan belum terkirim. Coba lagi.');
      return false;
    }
    patch(g.id, { sent: true });
    return true;
  };

  return {
    patch,
    send,
    checkIn: (g: Guest) => patch(g.id, { arrivedAt: nowHHMM() }),
    undoCheckIn: (g: Guest) =>
      Alert.alert('Batalkan check-in?', `${g.name} akan kembali ke daftar belum hadir.`, [
        { text: 'Tidak', style: 'cancel' },
        { text: 'Batalkan check-in', style: 'destructive', onPress: () => patch(g.id, { arrivedAt: undefined }) },
      ]),
  };
}
