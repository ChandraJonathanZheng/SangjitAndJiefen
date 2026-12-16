import { useState } from 'react';
import { View } from 'react-native';

import { Field, PrimaryButton, Screen, SelectField, TextButton, Warn } from '@/components/ui';
import { phoneChars } from '@/lib/format';
import { waNumber } from '@/lib/whatsapp';
import type { Guest, GuestSide } from '@/store/types';
import { space } from '@/theme';

export type GuestDraft = Pick<Guest, 'name' | 'wa' | 'side' | 'pax'>;
const PAX = [1, 2, 3, 4, 5, 6, 7, 8] as const;

// Shared by "Tambah tamu" and "Ubah tamu". seatsLeft = free seats; counted = seats this guest already holds (0 when new).
export function GuestForm({ initial, seatsLeft, counted, submitLabel, onSubmit, onDelete }: {
  initial: GuestDraft; seatsLeft: number; counted: number; submitLabel: string; onSubmit: (g: GuestDraft) => Promise<void>; onDelete?: () => Promise<void>;
}) {
  const [g, setG] = useState<GuestDraft>(initial);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Saves go to the server; show its message (e.g. seats taken by the partner meanwhile).
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try { await fn(); } catch (e) { setError((e as Error).message); setBusy(false); }
  };
  const over = g.pax - counted > seatsLeft;
  const ok = g.name.trim().length > 0 && !over && !busy;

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
    <Screen footer={<PrimaryButton label={submitLabel} disabled={!ok} onPress={() => run(() => onSubmit({ ...g, name: g.name.trim(), wa: g.wa.trim() }))} />}>
      {error ? <Warn>{error}</Warn> : null}
      <Field label="Nama" value={g.name} onChangeText={(v) => setG({ ...g, name: v })} autoCapitalize="words" autoFocus={!initial.name} />
      <Field label="Nomor WhatsApp" value={g.wa} onChangeText={(v) => setG({ ...g, wa: phoneChars(v) })} keyboardType="phone-pad" placeholder="08xx xxxx xxxx" hint="Untuk tombol Kirim via WA. Boleh diisi nanti." />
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
              <TextButton label="Hapus" tone="danger" onPress={() => run(onDelete)} />
            </View>
          </View>
        ) : (
          <TextButton label="Hapus tamu" tone="danger" onPress={() => setConfirm(true)} />
        )
      ) : null}
    </Screen>
  );
}
