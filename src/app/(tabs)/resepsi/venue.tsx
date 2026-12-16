import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Field, PrimaryButton, Screen, Section, Segmented, Small, Warn } from '@/components/ui';
import { digitsOnly, phoneChars } from '@/lib/format';
import { useStore } from '@/store/AppStore';
import type { Venue } from '@/store/types';
import { color, font } from '@/theme';

// Edits go into a draft; nothing changes until Simpan. Like a form bound to a copy of the row.
export default function VenueScreen() {
  const { state, update } = useStore();
  const [d, setD] = useState<Venue>(state.venue);
  const set = (patch: Partial<Venue>) => setD((x) => ({ ...x, ...patch }));
  const dirty = JSON.stringify(d) !== JSON.stringify(state.venue);
  const pax = state.guests.reduce((a, g) => a + g.pax, 0);
  const cap = parseInt(d.capacity, 10) || 0;
  const per = parseInt(d.perTable, 10) || 0;

  return (
    <Screen footer={<PrimaryButton label="Simpan" disabled={!dirty} onPress={() => { update({ venue: d }); router.back(); }} />}>
      <Section label="Tempat">
        <Field label="Nama tempat" value={d.name} onChangeText={(v) => set({ name: v })} />
        <Field label="Alamat" value={d.address} onChangeText={(v) => set({ address: v })} multiline />
      </Section>
      <Section label="Konsep makan">
        <Segmented value={d.meal} options={[{ id: 'meja', label: 'Makan meja' }, { id: 'buffet', label: 'Buffet' }]} onChange={(v) => set({ meal: v })} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Field label="Kapasitas (orang)" value={d.capacity} onChangeText={(v) => set({ capacity: digitsOnly(v) })} keyboardType="number-pad" /></View>
          {d.meal === 'meja' ? <View style={{ flex: 1 }}><Field label="Orang per meja" value={d.perTable} onChangeText={(v) => set({ perTable: digitsOnly(v) })} keyboardType="number-pad" /></View> : null}
        </View>
        {d.meal === 'meja' ? <Small>{per && cap ? `Butuh ${Math.ceil(cap / per)} meja untuk ${cap} orang.` : 'Isi kapasitas dan orang per meja.'}</Small> : null}
        {cap - pax < 0 ? <Warn>{`Tamu yang sudah diundang (${pax} orang) melebihi kapasitas ${cap} orang.`}</Warn> : <Small>{`Terisi ${pax} dari ${cap} orang.`}</Small>}
      </Section>
      <Section label="Dekorasi">
        <Field label="Paling pagi boleh dekor jam" value={d.decorFrom} onChangeText={(v) => set({ decorFrom: v })} placeholder="08.00" />
      </Section>
      <Section label="PIC venue">
        <Field label="Nama" value={d.picName} onChangeText={(v) => set({ picName: v })} />
        <Field label="Nomor telepon" value={d.picPhone} onChangeText={(v) => set({ picPhone: phoneChars(v) })} keyboardType="phone-pad" />
      </Section>
      {dirty ? <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.amber }}>Ada perubahan yang belum disimpan.</Text> : null}
    </Screen>
  );
}
