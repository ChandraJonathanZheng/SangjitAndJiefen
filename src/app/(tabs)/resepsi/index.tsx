import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Paywall } from '@/components/Paywall';
import { TabHeader } from '@/components/TabHeader';
import { Field, PrimaryButton, TextButton, Warn } from '@/components/ui';
import { waNumber, waUrl } from '@/lib/whatsapp';
import { useStore } from '@/store/AppStore';
import { arrivedHHMM, seats } from '@/store/selectors';
import type { Guest } from '@/store/types';
import { color, font, radius, space, type } from '@/theme';

type Tab = 'undangan' | 'checkin';
type Filter = 'semua' | 'belum' | 'sudah';

const meta = (g: Guest) => `${g.code} · Pihak ${g.side} · ${g.pax} orang`;
// RSVP answer from the invitation page, shown under the guest's name.
const rsvpText = (g: Guest) =>
  g.attending === true ? `Hadir ${g.rsvpPax} orang` : g.attending === false ? 'Tidak hadir' : g.sent ? 'Belum konfirmasi' : '';

function GuestRow({ g, open, onToggle }: { g: Guest; open: boolean; onToggle: () => void }) {
  const { state, guests } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const canWa = !g.sent && !!waNumber(g.wa);

  const sendWa = async () => {
    await Linking.openURL(waUrl(g, state.role, state.nameA, state.nameB));
    guests.markSent(g.id).catch((e) => setError((e as Error).message));
  };
  const remove = () => guests.remove(g.id).catch((e) => setError((e as Error).message));
  const edit = () => router.push({ pathname: '/guest/[id]', params: { id: g.id } });

  if (confirm) {
    return (
      <View style={{ borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: space.md, gap: space.sm }}>
        <Text style={type.body}>{`Hapus ${g.name} dari daftar? Kode ${g.code} tidak bisa dipakai lagi.`}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: space.xl }}>
          <TextButton tone="ink" label="Batal" onPress={() => setConfirm(false)} />
          <TextButton tone="danger" label="Hapus" onPress={remove} />
        </View>
        {error ? <Warn>{error}</Warn> : null}
      </View>
    );
  }

function GuestName({ g, sub }: { g: Guest; sub: string }) {
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: color.hairline, paddingVertical: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${g.name}, ${g.pax} orang. Tampilkan aksi`} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ fontFamily: font.semibold, fontSize: 17, color: color.ink }}>{g.name}</Text>
          <Text style={[type.small, { fontSize: 15 }]}>{meta(g)}</Text>
          {rsvpText(g) ? <Text style={{ fontFamily: font.medium, fontSize: 14, color: g.attending === true ? color.jade : g.attending === false ? color.zhuDeep : color.inkMuted }}>{rsvpText(g)}</Text> : null}
          {g.rsvpNote ? <Text style={[type.small, { fontStyle: 'italic' }]} numberOfLines={open ? undefined : 1}>{`“${g.rsvpNote}”`}</Text> : null}
        </Pressable>
        {g.sent ? (
          <Text style={{ fontFamily: font.body, fontSize: 16, color: color.inkMuted }}>✓ Terkirim</Text>
        ) : canWa ? (
          <TextButton label="Kirim" onPress={sendWa} accessibilityLabel={`Kirim undangan ke ${g.name} via WhatsApp`} />
        ) : (
          <TextButton label="Isi nomor WA" onPress={edit} />
        )}
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', gap: space.xl, alignItems: 'center' }}>
          <TextButton tone="ink" label="QR" accessibilityLabel={`QR tamu ${g.name}`} onPress={() => router.push({ pathname: '/guest/qr', params: { id: g.id } })} />
          <TextButton tone="ink" label="Undangan" onPress={() => router.push({ pathname: '/(tabs)/resepsi/preview', params: { guest: g.id } })} />
          {/* A sent invitation is locked: the guest already has its code. */}
          {!g.sent ? <TextButton tone="ink" label="Ubah" onPress={edit} /> : null}
          {!g.sent ? <View style={{ marginLeft: 'auto' }}><TextButton tone="danger" label="Hapus" accessibilityLabel={`Hapus ${g.name}`} onPress={() => setConfirm(true)} /></View> : null}
        </View>
      ) : null}
      {error ? <Warn>{error}</Warn> : null}
    </View>
  );
}

function CheckInRow({ g, onCheckIn }: { g: Guest; onCheckIn: (code: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.semibold, fontSize: 17, color: color.ink }}>{g.name}</Text>
        <Text style={[type.small, { fontSize: 15 }]}>{meta(g)}</Text>
      </View>
      {g.arrivedAt ? (
        <Text accessibilityLabel={`Hadir pukul ${arrivedHHMM(g.arrivedAt)}`} style={{ fontFamily: font.body, fontSize: 16, color: color.inkMuted, fontVariant: ['tabular-nums'] }}>{`✓ ${arrivedHHMM(g.arrivedAt)}`}</Text>
      ) : (
        <TextButton label="Check-in" accessibilityLabel={`Check-in ${g.name}`} onPress={() => onCheckIn(g.code)} />
      )}
    </View>
  );
}

function Chip({ label, count, on, onPress }: { label: string; count: number; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ minHeight: 36, paddingHorizontal: space.md, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: on ? color.ink : color.hairline, backgroundColor: on ? color.ink : color.paper }}>
      <Text style={{ fontFamily: font.medium, fontSize: 14, color: on ? color.paper : color.ink }}>{`${label} ${count}`}</Text>
    </Pressable>
  );
}

function GuestList() {
  const { state, guests } = useStore();
  const [tab, setTab] = useState<Tab>('undangan');
  const [filter, setFilter] = useState<Filter>('semua');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const s = seats(state);
  const total = state.guests.length;

  // The partner (or a second receptionist) may have changed guests on another phone.
  useFocusEffect(useCallback(() => { guests.reload().catch(() => {}); }, [guests]));
  const onRefresh = async () => {
    setRefreshing(true);
    await guests.reload().catch(() => {});
    setRefreshing(false);
  };

  const q = query.trim().toLowerCase();
  const match = useCallback((g: Guest) => !q || g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q), [q]);
  const shown = useMemo(
    () => state.guests.filter((g) => match(g) && (filter === 'semua' || (filter === 'belum' ? !g.sent : g.sent))),
    [state.guests, filter, match],
  );
  const pending = state.guests.filter((g) => !g.arrivedAt && match(g));
  const arrived = state.guests.filter((g) => g.arrivedAt && match(g)).sort((a, b) => (b.arrivedAt ?? '').localeCompare(a.arrivedAt ?? ''));
  const arrivedPax = state.guests.filter((g) => g.arrivedAt).reduce((a, g) => a + g.pax, 0);
  const rsvp = {
    yes: state.guests.reduce((a, g) => a + (g.attending ? g.rsvpPax ?? 0 : 0), 0),
    no: state.guests.filter((g) => g.attending === false).length,
    open: state.guests.filter((g) => g.sent && g.attending === null).length,
  };

  const checkIn = async (raw: string) => {
    const c = raw.trim().toUpperCase();
    if (!c) return;
    try {
      const r = await guests.checkIn(c);
      setMsg(r.status === 'ok'
        ? { text: `${r.guest.name} (${r.guest.pax} orang) telah hadir.`, ok: true }
        : { text: `${r.guest.name} sudah check-in pukul ${arrivedHHMM(r.guest.arrivedAt)}.`, ok: false });
      setCode('');
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: space.page, gap: space.lg, paddingBottom: 48 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={color.zhu} />}>
      <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: 32, lineHeight: 38, color: color.ink }}>Tamu & undangan</Text>
      <View style={{ flexDirection: 'row', gap: space.xxl }} accessibilityRole="tablist">
        {(['undangan', 'checkin'] as Tab[]).map((t) => {
          const on = tab === t;
          return (
            <Pressable key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: on ? color.zhu : 'transparent' }}>
              <Text style={{ fontFamily: on ? font.semibold : font.medium, fontSize: 17, color: on ? color.ink : color.inkMuted }}>{t === 'undangan' ? 'Undangan' : 'Check-in'}</Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'undangan' ? (
        <>
          <View style={{ gap: 2 }}>
            <Text style={{ fontFamily: font.semibold, fontSize: 20, color: color.ink }}>{`${s.sent} dari ${state.guests.length} terkirim`}</Text>
            <Text style={[type.small, { fontSize: 15 }]}>{`${rsvp.yes} orang konfirmasi hadir · ${rsvp.no} tidak hadir · ${rsvp.open} belum jawab`}</Text>
            <Pressable onPress={() => router.push('/(tabs)/resepsi/venue')} accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}>
              <Text style={[type.small, { fontSize: 15 }]}>{s.cap ? `${s.pax} dari ${s.cap} kursi terisi ›` : 'Kapasitas venue belum diisi ›'}</Text>
            </Pressable>
          </View>
          {s.canAdd ? (
            <PrimaryButton label="+ Tambah tamu" onPress={() => router.push('/guest/add')} />
          ) : (
            <Pressable onPress={() => router.push('/(tabs)/resepsi/venue')} accessibilityRole="button" style={{ minHeight: 52, paddingHorizontal: space.lg, borderRadius: radius.control, backgroundColor: color.zhuTint, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: font.semibold, fontSize: 15, color: color.zhuDeep }}>{s.cap ? 'Kursi penuh. Ubah kapasitas di venue' : 'Isi kapasitas venue dulu'}</Text>
              <Text style={{ color: color.zhuDeep, fontSize: 18 }}>›</Text>
            </Pressable>
          )}
          <View style={{ flexDirection: 'row', gap: space.xl }}>
            <TextButton label="Atur undangan" onPress={() => router.push('/(tabs)/resepsi/editor')} />
            <TextButton label="Pratinjau" onPress={() => router.push('/(tabs)/resepsi/preview')} />
          </View>
        </>
      ) : (
        <>
          <View style={{ gap: space.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: font.semibold, fontSize: 20, color: color.ink }}>{`${arrivedPax} orang hadir`}</Text>
              <Text style={[type.small, { fontSize: 16 }]}>{`dari ${s.pax} undangan`}</Text>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: color.hairline, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityLabel="Tamu hadir" accessibilityValue={{ min: 0, max: s.pax, now: arrivedPax }}>
              <View style={{ height: 6, backgroundColor: color.zhu, width: `${s.pax ? (arrivedPax / s.pax) * 100 : 0}%` }} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <Field label="Kode dari QR tamu" value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setMsg(null); }} placeholder="AM-001" autoCapitalize="characters" autoCorrect={false} onSubmitEditing={() => checkIn(code)} returnKeyType="done" />
            </View>
            <View style={{ width: 120 }}><PrimaryButton label="Check-in" onPress={() => checkIn(code)} disabled={!code.trim()} /></View>
          </View>
          {msg ? <Text accessibilityRole="alert" style={{ fontFamily: font.medium, fontSize: 15, color: msg.ok ? color.jade : color.amber }}>{msg.text}</Text> : null}
        </>
      )}

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Cari nama atau kode"
        placeholderTextColor={color.inkMuted}
        accessibilityLabel="Cari tamu"
        style={{ height: 48, borderRadius: radius.control, backgroundColor: color.sand, borderWidth: 1, borderColor: color.hairline, paddingHorizontal: space.lg, fontFamily: font.body, fontSize: 16, color: color.ink }}
      />

      {tab === 'undangan' ? (
        <>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Chip label="Semua" count={state.guests.length} on={filter === 'semua'} onPress={() => setFilter('semua')} />
            <Chip label="Belum" count={state.guests.filter((g) => !g.sent).length} on={filter === 'belum'} onPress={() => setFilter('belum')} />
            <Chip label="Terkirim" count={s.sent} on={filter === 'sudah'} onPress={() => setFilter('sudah')} />
          </View>
          <View style={{ borderTopWidth: 1, borderTopColor: color.hairline }}>
            {shown.map((g) => <GuestRow key={g.id} g={g} open={openId === g.id} onToggle={() => setOpenId(openId === g.id ? null : g.id)} />)}
          </View>
          {shown.length === 0 ? <Text style={type.small}>{query ? 'Tidak ada tamu yang cocok.' : 'Belum ada tamu di daftar ini.'}</Text> : null}
        </>
      ) : (
        <>
          {pending.length ? (
            <View accessibilityLabel="Belum hadir">
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 4 }}>
                <Text accessibilityRole="header" style={{ fontFamily: font.semibold, fontSize: 19, color: color.ink }}>Belum hadir</Text>
                <Text style={type.small}>{pending.length}</Text>
              </View>
              {pending.map((g) => <CheckInRow key={g.id} g={g} onCheckIn={checkIn} />)}
            </View>
          ) : null}
          {arrived.length ? (
            <View accessibilityLabel="Sudah hadir">
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 4 }}>
                <Text accessibilityRole="header" style={{ fontFamily: font.semibold, fontSize: 19, color: color.ink }}>Sudah hadir</Text>
                <Text style={type.small}>{arrived.length}</Text>
              </View>
              {arrived.map((g) => <CheckInRow key={g.id} g={g} onCheckIn={checkIn} />)}
            </View>
          ) : null}
          {!pending.length && !arrived.length ? <Text style={type.small}>{query ? 'Tidak ada tamu yang cocok.' : 'Belum ada tamu.'}</Text> : null}
        </>
      )}
    </ScrollView>
  );
}

export default function ResepsiTab() {
  const { state } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: color.paper }}>
      <TabHeader />
      {state.premium ? <GuestList /> : <Paywall />}
    </View>
  );
}
