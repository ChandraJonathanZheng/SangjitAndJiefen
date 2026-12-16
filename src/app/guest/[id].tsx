import { router, Stack, useLocalSearchParams } from 'expo-router';

import { GuestForm } from '@/components/GuestForm';
import { Body, Screen } from '@/components/ui';
import { useGuestActions } from '@/lib/useGuestActions';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';

// kirim=1: opened from "Kirim" for a guest without a number, so saving continues straight to WhatsApp.
export default function EditGuest() {
  const { id, kirim } = useLocalSearchParams<{ id: string; kirim?: string }>();
  const { state, update } = useStore();
  const { patch, send } = useGuestActions();
  const g = state.guests.find((x) => String(x.id) === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;
  if (g.sent) return <Screen><Body>Undangan sudah terkirim, data tamu ini tidak bisa diubah lagi.</Body></Screen>;
  return (
    <>
      <Stack.Screen options={{ title: kirim ? 'Kirim undangan' : 'Ubah tamu' }} />
      <GuestForm
        initial={{ name: g.name, wa: g.wa, side: g.side, pax: g.pax }}
        seatsLeft={seats(state).left}
        counted={g.pax}
        submitLabel={kirim ? 'Simpan & kirim via WA' : 'Simpan'}
        needsWa={!!kirim}
        onSubmit={(d) => {
          patch(g.id, d);
          router.back();
          if (kirim) void send({ ...g, ...d });
        }}
        onDelete={kirim ? undefined : () => {
          router.back();
          update((s) => ({ guests: s.guests.filter((x) => x.id !== g.id) }));
        }}
      />
    </>
  );
}
