import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Paywall } from '@/components/Paywall';
import { TabHeader } from '@/components/TabHeader';
import { FilterChips, List, OutlineButton, PrimaryButton, Screen, SearchField, Small, TabBar, TextButton, Title } from '@/components/ui';
import { useGuestActions } from '@/lib/useGuestActions';
import { guestCode } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { seats } from '@/store/selectors';
import type { Guest } from '@/store/types';
import { color, font, space, type } from '@/theme';

type Tab = 'undangan' | 'checkin';
const TABS: { id: Tab; label: string }[] = [{ id: 'undangan', label: 'Undangan' }, { id: 'checkin', label: 'Check-in' }];

const matches = (g: Guest, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || g.name.toLowerCase().includes(q) || guestCode(g).toLowerCase().includes(q);
};
const sumPax = (gs: Guest[]) => gs.reduce((a, g) => a + g.pax, 0);

const rowStyle = { borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: 8 } as const;

function GuestName({ g, sub }: { g: Guest; sub: string }) {
  return (
    <>
      <Text style={[type.bodyMedium, { fontFamily: font.semibold }]}>{g.name}</Text>
      <Text style={type.small}>{sub}</Text>
    </>
  );
}

function Done({ label }: { label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
      <Icon name="check" size={20} color={color.inkMuted} />
      <Text style={{ fontFamily: font.body, fontSize: 15, color: color.inkMuted }}>{label}</Text>
    </View>
  );
}

function Summary({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View style={{ minHeight: 56 }}>
      <Text style={{ fontFamily: font.semibold, fontSize: 18, lineHeight: 26, color: color.ink }}>{title}</Text>
      {children}
    </View>
  );
}

function InvitationRow({ g, open, onToggle }: { g: Guest; open: boolean; onToggle: () => void }) {
  const { send } = useGuestActions();
  const id = String(g.id);
  return (
    <View style={rowStyle}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${g.name}, pihak ${g.side}, ${g.pax} orang. Tampilkan aksi`} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
          <GuestName g={g} sub={`Pihak ${g.side} · ${g.pax} orang`} />
        </Pressable>
        {g.sent ? <Done label="Terkirim" /> : <TextButton icon="send" align="center" label="Kirim" onPress={() => send(g)} accessibilityLabel={`Kirim undangan ke ${g.name} via WhatsApp`} />}
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', gap: space.xl }}>
          <TextButton tone="ink" label="QR" accessibilityLabel={`QR tamu ${g.name}`} onPress={() => router.push({ pathname: '/guest/qr', params: { id } })} />
          <TextButton tone="ink" label="Undangan" onPress={() => router.push({ pathname: '/(tabs)/resepsi/preview', params: { guest: id } })} />
          {/* A sent invitation is locked: the guest already has its code. */}
          {!g.sent ? <TextButton tone="ink" label="Ubah" onPress={() => router.push({ pathname: '/guest/[id]', params: { id } })} /> : null}
        </View>
      ) : null}
    </View>
  );
}

function InvitationsTab() {
  const { state } = useStore();
  const [filter, setFilter] = useState<'semua' | 'belum' | 'sudah'>('semua');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const s = seats(state);
  const total = state.guests.length;

  // Invitations that still need sending come first.
  const shown = state.guests
    .filter((g) => (filter === 'semua' || g.sent === (filter === 'sudah')) && matches(g, query))
    .sort((a, b) => Number(a.sent) - Number(b.sent));
  const seatText = s.left === null ? 'kapasitas belum diisi' : s.left > 0 ? `${s.left} kursi tersisa` : s.left === 0 ? 'kursi penuh' : `kelebihan ${-s.left} orang`;

  return (
    <>
      <Summary title={`${s.sent} dari ${total} undangan terkirim`}>
        <Pressable onPress={() => router.push('/(tabs)/resepsi/venue')} accessibilityRole="button" accessibilityLabel={`${s.pax} tamu, ${seatText}. Buka venue`} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
          <Text style={[type.small, { fontSize: 15 }, !s.canAdd && { color: color.zhuDeep }]}>{`${s.pax} tamu · ${seatText}`}</Text>
          <Icon name="chevron" size={14} color={color.inkMuted} />
        </Pressable>
      </Summary>
      <PrimaryButton icon="plus" label="Tambah tamu" disabled={!s.canAdd} onPress={() => router.push('/guest/add')} />
      {!s.canAdd ? <Small>Kursi venue penuh. Tambah kapasitas di venue untuk mengundang lagi.</Small> : null}
      <SearchField label="Cari nama atau kode" value={query} onChangeText={setQuery} />
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[{ id: 'semua', label: 'Semua', count: total }, { id: 'belum', label: 'Belum terkirim', count: total - s.sent }, { id: 'sudah', label: 'Terkirim', count: s.sent }]}
      />
      <List>
        {shown.map((g) => <InvitationRow key={g.id} g={g} open={openId === g.id} onToggle={() => setOpenId(openId === g.id ? null : g.id)} />)}
      </List>
      {shown.length === 0 ? <Small>{query ? 'Tidak ada tamu yang cocok.' : 'Belum ada tamu di daftar ini.'}</Small> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xxl }}>
        <TextButton tone="ink" icon="gear" label="Atur undangan" onPress={() => router.push('/(tabs)/resepsi/editor')} />
        <View style={{ width: 1, height: 24, backgroundColor: color.hairline }} />
        <TextButton tone="ink" icon="eye" label="Pratinjau" onPress={() => router.push('/(tabs)/resepsi/preview')} />
      </View>
    </>
  );
}

function CheckInTab() {
  const { state } = useStore();
  const { checkIn, undoCheckIn } = useGuestActions();
  const [filter, setFilter] = useState<'semua' | 'belum' | 'hadir'>('semua');
  const [query, setQuery] = useState('');
  const s = seats(state);
  const shown = state.guests.filter((g) => (filter === 'semua' || !!g.arrivedAt === (filter === 'hadir')) && matches(g, query));

  return (
    <>
      <Summary title={`${s.arrivedPax} dari ${s.pax} tamu hadir`} />
      <PrimaryButton icon="scan" label="Pindai QR tamu" onPress={() => router.push('/guest/scan')} />
      <SearchField label="Cari nama atau kode" value={query} onChangeText={setQuery} />
      {/* Counts are people, not invitations, to match the line above. */}
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[{ id: 'semua', label: 'Semua', count: s.pax }, { id: 'belum', label: 'Belum hadir', count: sumPax(state.guests.filter((g) => !g.arrivedAt)) }, { id: 'hadir', label: 'Hadir', count: s.arrivedPax }]}
      />
      <List>
        {shown.map((g) => (
          <View key={g.id} style={[rowStyle, { flexDirection: 'row', alignItems: 'center', gap: space.md }]}>
            <View style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
              <GuestName g={g} sub={`${guestCode(g)} · ${g.pax} orang`} />
            </View>
            {g.arrivedAt ? (
              <Pressable onPress={() => undoCheckIn(g)} accessibilityRole="button" accessibilityLabel={`${g.name} hadir pukul ${g.arrivedAt}. Batalkan check-in`}>
                <Done label={`Hadir ${g.arrivedAt}`} />
              </Pressable>
            ) : (
              <OutlineButton compact label="Check-in" accessibilityLabel={`Check-in ${g.name}`} onPress={() => checkIn(g)} />
            )}
          </View>
        ))}
      </List>
      {shown.length === 0 ? <Small>{query ? 'Tidak ada tamu yang cocok.' : 'Belum ada tamu di daftar ini.'}</Small> : null}
    </>
  );
}

function Guests() {
  const [tab, setTab] = useState<Tab>('undangan');
  return (
    <Screen>
      <View style={{ gap: space.sm }}>
        <Title style={{ fontSize: 32, lineHeight: 40 }}>Tamu & undangan</Title>
        <TabBar value={tab} options={TABS} onChange={setTab} />
      </View>
      {tab === 'undangan' ? <InvitationsTab /> : <CheckInTab />}
    </Screen>
  );
}

export default function ResepsiTab() {
  const { state } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Resepsi" />
      {state.premium ? <Guests /> : <Paywall />}
    </View>
  );
}
