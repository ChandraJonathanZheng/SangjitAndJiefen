import { useState } from 'react';
import { View } from 'react-native';

import { Field, PrimaryButton, Screen, SelectField, TextButton, Warn } from '@/components/ui';
import { phoneChars } from '@/lib/format';
import { waNumber } from '@/lib/whatsapp';
import type { Guest, GuestSide } from '@/store/types';
import { space } from '@/theme';

export type GuestDraft = Pick<Guest, 'name' | 'wa' | 'side' | 'pax'>;
const PAX = [1, 2, 3, 4, 5, 6, 7, 8] as const;

// Shared by "Tambah tamu" and "Ubah tamu". seatsLeft = free seats, null when the venue has no capacity yet;
// counted = seats this guest already holds (0 when new). needsWa = opened to fill in the number before sending.
export function GuestForm({ initial, seatsLeft, counted, submitLabel, needsWa, onSubmit, onDelete }: {
  initial: GuestDraft; seatsLeft: number | null; counted: number; submitLabel: string; needsWa?: boolean;
  onSubmit: (g: GuestDraft) => void; onDelete?: () => void;
}) {
  const [g, setG] = useState<GuestDraft>(initial);
  const [confirm, setConfirm] = useState(false);
  const [waError, setWaError] = useState('');
  const set = (patch: Partial<GuestDraft>) => setG((x) => ({ ...x, ...patch }));

  const free = seatsLeft === null ? Infinity : Math.max(0, seatsLeft + counted);
  // An existing guest may always keep or lower their seats, even when the venue is already over capacity.
  const over = g.pax > counted && g.pax > free;
  const ok = g.name.trim().length > 0 && !over;

  const checkWa = () => {
    const wa = g.wa.trim();
    const error = waNumber(wa) ? '' : wa ? 'Nomor belum lengkap. Contoh: 0812 3456 7890.' : needsWa ? 'Isi nomor WhatsApp dulu.' : '';
    setWaError(error);
    return !error;
  };
  const submit = () => {
    if (checkWa()) onSubmit({ ...g, name: g.name.trim(), wa: g.wa.trim() });
  };

  const wa = (
    <Field
      label="Nomor WhatsApp" value={g.wa} onChangeText={(v) => { set({ wa: phoneChars(v) }); setWaError(''); }}
      keyboardType="phone-pad" autoComplete="tel" placeholder="0812 3456 7890" autoFocus={needsWa}
      error={waError} hint={needsWa ? `Undangan ${initial.name} dikirim ke nomor ini.` : 'Untuk kirim undangan. Boleh diisi nanti.'}
    />
  );

  return (
    <Screen footer={<PrimaryButton label={submitLabel} icon={needsWa ? 'send' : undefined} disabled={!ok} onPress={submit} />}>
      {needsWa ? wa : null}
      <Field label="Nama" value={g.name} onChangeText={(v) => set({ name: v })} autoCapitalize="words" autoFocus={!initial.name} placeholder="Nama tamu atau keluarga" />
      {needsWa ? null : wa}
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <SelectField<GuestSide> label="Pihak" value={g.side} options={['pria', 'wanita']} onChange={(v) => set({ side: v })} format={(v) => (v === 'pria' ? 'Pihak pria' : 'Pihak wanita')} />
        <SelectField<number> label="Jumlah orang" value={g.pax} options={PAX} onChange={(v) => set({ pax: v })} />
      </View>
      {over ? <Warn>{free ? `Sisa ${free} kursi. Kurangi jumlah orang.` : 'Kursi venue sudah penuh. Tambah kapasitas di halaman venue.'}</Warn> : null}
      {onDelete ? (
        confirm ? (
          <View style={{ gap: space.sm }}>
            <Warn>{`Hapus ${initial.name} dari daftar? Kode tamunya tidak bisa dipakai lagi.`}</Warn>
            <View style={{ flexDirection: 'row', gap: space.xl }}>
              <TextButton label="Batal" tone="ink" onPress={() => setConfirm(false)} />
              <TextButton label="Hapus" tone="danger" onPress={onDelete} />
            </View>
          </View>
        ) : (
          <TextButton label="Hapus tamu" tone="danger" onPress={() => setConfirm(true)} />
        )
      ) : null}
    </Screen>
  );
}
