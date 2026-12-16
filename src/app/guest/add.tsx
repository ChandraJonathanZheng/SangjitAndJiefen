import { router } from 'expo-router';

import { GuestForm } from '@/components/GuestForm';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';

export default function AddGuest() {
  const { state, update } = useStore();
  return (
    <GuestForm
      initial={{ name: '', wa: '', side: state.role, pax: 2 }}
      seatsLeft={seats(state).left}
      counted={0}
      submitLabel="Tambah ke daftar"
      onSubmit={(g) => {
        update((s) => ({ guests: [...s.guests, { ...g, id: s.nextGuestId, sent: false }], nextGuestId: s.nextGuestId + 1 }));
        router.back();
      }}
    />
  );
}
