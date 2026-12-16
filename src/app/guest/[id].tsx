import { router, useLocalSearchParams } from 'expo-router';

import { GuestForm } from '@/components/GuestForm';
import { Body, Screen } from '@/components/ui';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';

export default function EditGuest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update } = useStore();
  const g = state.guests.find((x) => String(x.id) === id);
  if (!g) return <Screen><Body>Tamu tidak ditemukan.</Body></Screen>;
  if (g.sent) return <Screen><Body>Undangan sudah terkirim, data tamu ini tidak bisa diubah lagi.</Body></Screen>;
  return (
    <GuestForm
      initial={{ name: g.name, wa: g.wa, side: g.side, pax: g.pax }}
      seatsLeft={seats(state).left}
      counted={g.pax}
      submitLabel="Simpan"
      onSubmit={(d) => {
        update((s) => ({ guests: s.guests.map((x) => (x.id === g.id ? { ...x, ...d } : x)) }));
        router.back();
      }}
      onDelete={() => {
        update((s) => ({ guests: s.guests.filter((x) => x.id !== g.id) }));
        router.back();
      }}
    />
  );
}
