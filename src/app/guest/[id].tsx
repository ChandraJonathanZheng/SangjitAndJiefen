import { router, Stack, useLocalSearchParams } from 'expo-router';

import { GuestForm } from '@/components/GuestForm';
import { Body, Screen } from '@/components/ui';
import { useGuestActions } from '@/lib/useGuestActions';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';

// kirim=1: opened from "Kirim" for a guest without a number, so saving continues straight to WhatsApp.
export default function EditGuest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, guests } = useStore();
  const g = state.guests.find((x) => x.id === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;
  if (g.sent) return <Screen><Body>Undangan sudah terkirim, data tamu ini tidak bisa diubah lagi.</Body></Screen>;
  return (
    <GuestForm
      initial={{ name: g.name, wa: g.wa, side: g.side, pax: g.pax }}
      seatsLeft={seats(state).left ?? 0}
      counted={g.pax}
      submitLabel="Simpan"
      onSubmit={async (d) => {
        await guests.edit(g.id, d);
        router.back();
      }}
      onDelete={async () => {
        await guests.remove(g.id);
        router.back();
      }}
    />
  );
}
