import { router } from 'expo-router';

import { GuestForm } from '@/components/GuestForm';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';

export default function AddGuest() {
  const { state, guests } = useStore();
  return (
    <GuestForm
      initial={{ name: '', wa: '', side: state.role, pax: 2 }}
      seatsLeft={seats(state).left}
      counted={0}
      submitLabel="Tambah ke daftar"
      onSubmit={async (g) => {
        await guests.add(g);
        router.back();
      }}
    />
  );
}
