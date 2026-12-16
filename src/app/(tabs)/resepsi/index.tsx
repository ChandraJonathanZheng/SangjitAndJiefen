import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { Paywall } from '@/components/Paywall';
import { TabHeader } from '@/components/TabHeader';
import { Field, List, PrimaryButton, Screen, Section, Segmented, Small, TextButton, Title } from '@/components/ui';
import { nowHHMM } from '@/lib/format';
import { guestCode, waNumber, waUrl } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';
import type { Guest } from '@/store/types';
import { color, font, space, type } from '@/theme';

type Filter = 'semua' | 'belum' | 'sudah' | 'hadir';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'semua', label: 'Semua' }, { id: 'belum', label: 'Belum' }, { id: 'sudah', label: 'Terkirim' }, { id: 'hadir', label: 'Hadir' },
];

function GuestRow({ g, open, onToggle }: { g: Guest; open: boolean; onToggle: () => void }) {
  const { state, update } = useStore();
  const canWa = !g.sent && !!waNumber(g.wa);

  const sendWa = async () => {
    await Linking.openURL(waUrl(g, state.role, state.nameA, state.nameB));
    update((s) => ({ guests: s.guests.map((x) => (x.id === g.id ? { ...x, sent: true } : x)) }));
  };

  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${g.name}, ${g.pax} orang. Tampilkan aksi`} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
          <Text style={type.bodyMedium}>{g.name}</Text>
          <Text style={type.small}>{`Pihak ${g.side} · ${g.pax} orang`}</Text>
          {g.arrivedAt ? <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.jade }}>{`Hadir ${g.arrivedAt}`}</Text> : null}
        </Pressable>
        {g.sent ? (
          <Text style={{ fontFamily: font.body, fontSize: 14, color: color.jade }}>Terkirim</Text>
        ) : canWa ? (
          <TextButton label="Kirim via WA" onPress={sendWa} accessibilityLabel={`Kirim undangan ke ${g.name} via WhatsApp`} />
        ) : (
          <TextButton label="Isi nomor WA" onPress={() => router.push({ pathname: '/guest/[id]', params: { id: String(g.id) } })} />
        )}
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', gap: space.xl }}>
          <TextButton tone="ink" label="QR" accessibilityLabel={`QR tamu ${g.name}`} onPress={() => router.push({ pathname: '/guest/qr', params: { id: String(g.id) } })} />
          <TextButton tone="ink" label="Undangan" onPress={() => router.push({ pathname: '/(tabs)/resepsi/preview', params: { guest: String(g.id) } })} />
          {/* A sent invitation is locked: the guest already has its code. */}
          {!g.sent ? <TextButton tone="ink" label="Ubah" onPress={() => router.push({ pathname: '/guest/[id]', params: { id: String(g.id) } })} /> : null}
        </View>
      ) : null}
    </View>
  );
}

function GuestBook() {
  const { state, update } = useStore();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const arrived = state.guests.filter((g) => g.arrivedAt);
  const s = seats(state);

  const checkIn = () => {
    const c = code.trim().toUpperCase();
    const g = state.guests.find((x) => guestCode(x) === c);
    if (!g) return setMsg({ text: `Kode ${c || 'kosong'} tidak ada di daftar tamu.`, ok: false });
    if (g.arrivedAt) return setMsg({ text: `${g.name} sudah check-in pukul ${g.arrivedAt}.`, ok: false });
    const t = nowHHMM();
    update((st) => ({ guests: st.guests.map((x) => (x.id === g.id ? { ...x, arrivedAt: t } : x)) }));
    setMsg({ text: `${g.name} (${g.pax} orang) telah hadir.`, ok: true });
    setCode('');
  };

  return (
    <Section label={`Buku tamu · ${arrived.reduce((a, g) => a + g.pax, 0)} dari ${s.pax} orang hadir`}>
      <Field label="Kode dari QR tamu" value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setMsg(null); }} placeholder="AM-001" autoCapitalize="characters" autoCorrect={false} onSubmitEditing={checkIn} returnKeyType="done" />
      <PrimaryButton label="Check-in" tone="jade" onPress={checkIn} />
      {msg ? <Text accessibilityRole="alert" style={{ fontFamily: font.medium, fontSize: 14, color: msg.ok ? color.jade : color.amber }}>{msg.text}</Text> : null}
    </Section>
  );
}

function GuestList() {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>('semua');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const s = seats(state);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.guests.filter((g) => {
      const pass = filter === 'semua' || (filter === 'belum' ? !g.sent : filter === 'hadir' ? !!g.arrivedAt : g.sent);
      return pass && (!q || g.name.toLowerCase().includes(q) || guestCode(g).toLowerCase() === q);
    });
  }, [state.guests, filter, query]);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Title>Tamu & undangan</Title>
          <Text style={{ fontFamily: font.medium, fontSize: 14, color: color.zhu }}>{`${s.sent} dari ${state.guests.length} terkirim`}</Text>
          <Small>{`${state.guests.length} undangan, ${s.pax} orang`}</Small>
        </View>
        {s.canAdd ? (
          <Pressable onPress={() => router.push('/guest/add')} accessibilityRole="button" accessibilityLabel="Tambah tamu" style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color.zhu, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: color.onZhu, fontSize: 26, lineHeight: 28 }}>+</Text>
          </Pressable>
        ) : null}
      </View>

      <Pressable onPress={() => router.push('/(tabs)/resepsi/venue')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.md, borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.hairline }}>
        <View>
          <Text style={[type.bodyMedium, !s.canAdd && s.cap > 0 && { color: color.zhuDeep }]}>{s.cap ? (s.canAdd ? `Sisa ${s.left} kursi` : 'Kursi penuh') : 'Kapasitas venue belum diisi'}</Text>
          <Small>{s.cap ? `dari kapasitas ${s.cap} orang · ubah di venue` : 'Isi di halaman venue'}</Small>
        </View>
        <Text style={{ color: color.inkMuted, fontSize: 22 }}>›</Text>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: space.xl }}>
        <TextButton label="Atur undangan" onPress={() => router.push('/(tabs)/resepsi/editor')} />
        <TextButton label="Pratinjau" onPress={() => router.push('/(tabs)/resepsi/preview')} />
      </View>

      <GuestBook />

      <Section>
        <Field label="Cari tamu" value={query} onChangeText={setQuery} placeholder="Nama atau kode" />
        <Segmented value={filter} options={FILTERS} onChange={setFilter} />
        <List>
          {shown.map((g) => <GuestRow key={g.id} g={g} open={openId === g.id} onToggle={() => setOpenId(openId === g.id ? null : g.id)} />)}
        </List>
        {shown.length === 0 ? <Small>{query ? 'Tidak ada tamu yang cocok.' : 'Belum ada tamu di daftar ini.'}</Small> : null}
      </Section>
    </Screen>
  );
}

export default function ResepsiTab() {
  const { state } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <TabHeader />
      {state.premium ? <GuestList /> : <Paywall />}
    </View>
  );
}
