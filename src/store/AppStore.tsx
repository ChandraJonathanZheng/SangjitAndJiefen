import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';

import { applyPending, diff, mergePatch } from './sync';
import { spaceApi, type AuthFetch, type CheckInResult, type GuestInput, type Member, type SpaceDto } from './spaceApi';
import type { AppState, Guest, Role, SharedState } from './types';

// The couple's planning data lives on the server in one shared "Rumah Pernikahan".
// This store keeps a copy on the phone (so the app opens offline), applies edits at once,
// and sends them to the server in small batches. Think of it as a write-behind cache.

const cacheKey = (userId: string) => `sangjit.space.v2.${userId}`;
const FLUSH_MS = 600;
const POLL_MS = 15000;

export const initialShared: SharedState = {
  onboarded: false,
  nameA: '',
  nameB: '',
  shioA: 'Naga',
  shioB: 'Kelinci',
  parents: {
    ap: { shio: 'Monyet', dead: false },
    ip: { shio: 'Ular', dead: false },
    aw: { shio: 'Ayam', dead: false },
    iw: { shio: 'Kambing', dead: false },
  },
  sangjitDate: null,
  sangjitDatePick: null,
  done: {},
  sangjitDone: false,
  peek: false,
  nominalSusu: '8888000',
  jam: '10.00',
  lokasi: 'Rumah keluarga wanita',
  alamat: '',
  sjTl: [
    { t: '10.00', name: 'Penyambutan keluarga pria' },
    { t: '10.10', name: 'Pembukaan dan perkenalan' },
    { t: '10.20', name: 'Penyerahan seserahan' },
    { t: '10.40', name: 'Penyerahan balasan' },
    { t: '10.55', name: 'Foto bersama keluarga' },
    { t: '11.15', name: 'Makan bersama' },
  ],
  venue: {
    name: '', address: '', meal: 'meja', capacity: '200', perTable: '10', decorFrom: '08.00', picName: '', picPhone: '',
  },
  invitation: {
    title: 'Resepsi pernikahan',
    names: '',
    opening: 'Dengan sukacita kami mengundang Anda untuk hadir di resepsi pernikahan kami.',
    parentsA: '',
    parentsB: '',
    date: 'Sabtu, 15 Mei 2027',
    time: '18.00 WIB',
    showQr: true,
    photo: '',
    sections: [{ id: 1, title: 'Dress code', body: '', photo: '' }],
    order: ['intro', 'event', 'sec:1', 'qr'],
  },
  nextSectionId: 2,
};

const SHARED_KEYS = Object.keys(initialShared) as (keyof SharedState)[];

export type SpaceInfo = { id: string; inviteCode: string; premium: boolean; role: Role; members: Member[] };

type Data = {
  userId: string;
  space: SpaceInfo | null; // null = no wedding yet
  shared: SharedState;
  guests: Guest[];
};

type Patch = Partial<AppState> | ((s: AppState) => Partial<AppState>);
type Update = (patch: Patch) => void;

export type GuestActions = {
  add: (g: GuestInput) => Promise<Guest>;
  edit: (id: string, g: GuestInput) => Promise<Guest>;
  remove: (id: string) => Promise<void>;
  markSent: (id: string) => Promise<void>;
  checkIn: (code: string) => Promise<CheckInResult>;
  reload: () => Promise<void>;
};

type Store = {
  state: AppState;
  update: Update;
  ready: boolean; // this account's data is known (from cache or server)
  space: SpaceInfo | null;
  loadError: string | null; // set when we have neither cache nor server
  syncing: boolean;
  syncError: string | null;
  createSpace: (role: Role, names: { nameA: string; nameB: string }) => Promise<void>;
  joinSpace: (code: string) => Promise<void>;
  unlockPremium: () => Promise<void>;
  refresh: () => Promise<void>;
  guests: GuestActions;
};

const Ctx = createContext<Store | null>(null);

const toInfo = (d: SpaceDto): SpaceInfo => ({ id: d.id, inviteCode: d.inviteCode, premium: d.premium, role: d.role, members: d.members });
const toShared = (d: SpaceDto): SharedState => ({ ...initialShared, ...d.state });

export function AppStoreProvider({ userId, authFetch, children }: { userId: string | null; authFetch: AuthFetch; children: ReactNode }) {
  const api = useMemo(() => spaceApi(authFetch), [authFetch]);
  const [data, setData] = useState<Data | null>(null);
  const [draft, setDraft] = useState<AppState['invitationDraft']>(null);
  const [loadErr, setLoadErr] = useState<{ userId: string; msg: string } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const pending = useRef<Record<string, unknown>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushing = useRef(false);
  const dataRef = useRef<Data | null>(null);
  const flushRef = useRef<() => void>(() => {});
  useEffect(() => { dataRef.current = data; }, [data]);

  const ready = !!userId && data?.userId === userId;

  // Apply a server snapshot without losing edits that are still on their way.
  const applyServer = useCallback((uid: string, dto: SpaceDto | null, guests?: Guest[]) => {
    setData((prev) => {
      const same = prev?.userId === uid;
      const shared = dto ? applyPending(toShared(dto), pending.current) : initialShared;
      return {
        userId: uid,
        space: dto ? toInfo(dto) : null,
        shared,
        guests: guests ?? (same && dto?.premium ? prev!.guests : []),
      };
    });
  }, []);

  const loadGuests = useCallback(async () => {
    const d = dataRef.current;
    if (!d?.space?.premium) return;
    const list = await api.guests();
    setData((prev) => (prev && prev.userId === d.userId ? { ...prev, guests: list } : prev));
  }, [api]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const dto = await api.get();
    const guests = dto?.premium ? await api.guests() : [];
    applyServer(userId, dto, guests);
    setLoadErr(null);
  }, [api, userId, applyServer]);

  // Account switch: read this account's cached copy, then ask the server.
  useEffect(() => {
    pending.current = {};
    if (!userId) return; // `ready` turns false by itself: data belongs to another userId
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(cacheKey(userId));
        if (raw && !cancelled) {
          const c = JSON.parse(raw) as Omit<Data, 'userId'> & { pending?: Record<string, unknown> };
          pending.current = c.pending ?? {};
          setData({ userId, space: c.space, guests: c.guests ?? [], shared: { ...initialShared, ...c.shared } });
        }
      } catch {
        // unreadable cache: fall through to the server
      }
      try {
        const dto = await api.get();
        const guests = dto?.premium ? await api.guests() : [];
        if (!cancelled) applyServer(userId, dto, guests);
      } catch (e) {
        if (!cancelled && dataRef.current?.userId !== userId) setLoadErr({ userId, msg: (e as Error).message });
      }
    })();
    return () => { cancelled = true; };
  }, [userId, api, applyServer]);

  // Keep the phone copy current, including unsent edits.
  useEffect(() => {
    if (data) {
      AsyncStorage.setItem(cacheKey(data.userId), JSON.stringify({ space: data.space, shared: data.shared, guests: data.guests, pending: pending.current })).catch(() => {});
    }
  }, [data]);

  const flush = useCallback(async () => {
    if (flushing.current || !Object.keys(pending.current).length || !dataRef.current?.space) return;
    flushing.current = true;
    const batch = pending.current;
    pending.current = {};
    setSyncing(true);
    try {
      await api.patch(batch);
      setSyncError(null);
    } catch (e) {
      pending.current = mergePatch(batch, pending.current); // retry later, newer edits still win
      setSyncError((e as Error).message);
      if (!timer.current) timer.current = setTimeout(() => { timer.current = null; flushRef.current(); }, 5000);
    } finally {
      flushing.current = false;
      setSyncing(false);
      if (Object.keys(pending.current).length && !timer.current) {
        timer.current = setTimeout(() => { timer.current = null; flushRef.current(); }, FLUSH_MS);
      }
    }
  }, [api]);
  useEffect(() => { flushRef.current = () => { flush(); }; }, [flush]);

  const update = useCallback<Update>((patch) => {
    const d = dataRef.current;
    if (!d) return;
    const cur: AppState = { ...d.shared, role: d.space?.role ?? 'pria', premium: !!d.space?.premium, guests: d.guests, invitationDraft: draft };
    const p = typeof patch === 'function' ? patch(cur) : patch;
    if ('invitationDraft' in p) setDraft(p.invitationDraft ?? null);
    const nextShared = { ...d.shared };
    for (const k of SHARED_KEYS) if (k in p) (nextShared as Record<string, unknown>)[k] = (p as Record<string, unknown>)[k];
    const changes = diff(d.shared, nextShared);
    if (!Object.keys(changes).length) return;
    pending.current = mergePatch(pending.current, changes);
    const nd = { ...d, shared: nextShared };
    dataRef.current = nd;
    setData(nd);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = null; flush(); }, FLUSH_MS);
  }, [draft, flush]);

  // See the partner's edits: poll while the app is open, and when it comes back to the front.
  useEffect(() => {
    if (!userId) return;
    const tick = () => {
      if (RNAppState.currentState !== 'active' || Object.keys(pending.current).length || !dataRef.current?.space) return;
      refresh().catch(() => {});
    };
    const id = setInterval(tick, POLL_MS);
    const sub = RNAppState.addEventListener('change', (s) => { if (s === 'active') { flush(); tick(); } });
    return () => { clearInterval(id); sub.remove(); };
  }, [userId, refresh, flush]);

  const createSpace = useCallback(async (role: Role, names: { nameA: string; nameB: string }) => {
    if (!userId) return;
    const dto = await api.create(role);
    const base = toShared(dto);
    const shared = { ...base, ...names };
    pending.current = diff(base, shared);
    const nd: Data = { userId, space: toInfo(dto), shared, guests: [] };
    dataRef.current = nd; // flush() reads the ref before React re-renders
    setData(nd);
    await flush();
  }, [api, userId, flush]);

  const joinSpace = useCallback(async (code: string) => {
    if (!userId) return;
    const dto = await api.join(code);
    pending.current = {};
    const nd: Data = { userId, space: toInfo(dto), shared: toShared(dto), guests: dto.premium ? await api.guests() : [] };
    dataRef.current = nd;
    setData(nd);
  }, [api, userId]);

  const unlockPremium = useCallback(async () => {
    await api.devUnlockPremium();
    await refresh();
  }, [api, refresh]);

  const setGuest = useCallback((g: Guest) => {
    setData((prev) => {
      if (!prev) return prev;
      const has = prev.guests.some((x) => x.id === g.id);
      return { ...prev, guests: has ? prev.guests.map((x) => (x.id === g.id ? g : x)) : [...prev.guests, g] };
    });
  }, []);

  const guests = useMemo<GuestActions>(() => ({
    add: async (g) => { const r = await api.addGuest(g); setGuest(r); return r; },
    edit: async (id, g) => { const r = await api.editGuest(id, g); setGuest(r); return r; },
    remove: async (id) => {
      await api.removeGuest(id);
      setData((prev) => (prev ? { ...prev, guests: prev.guests.filter((x) => x.id !== id) } : prev));
    },
    markSent: async (id) => { setGuest(await api.markSent(id)); },
    checkIn: async (code) => { const r = await api.checkIn(code); setGuest(r.guest); return r; },
    reload: loadGuests,
  }), [api, setGuest, loadGuests]);

  const state = useMemo<AppState>(() => {
    const d = ready ? data! : null;
    return {
      ...(d?.shared ?? initialShared),
      role: d?.space?.role ?? 'pria',
      premium: !!d?.space?.premium,
      guests: d?.guests ?? [],
      invitationDraft: draft,
    };
  }, [ready, data, draft]);

  const loadError = loadErr && loadErr.userId === userId ? loadErr.msg : null;

  const value = useMemo<Store>(() => ({
    state, update, ready, space: ready ? data!.space : null, loadError, syncing, syncError,
    createSpace, joinSpace, unlockPremium, refresh, guests,
  }), [state, update, ready, data, loadError, syncing, syncError, createSpace, joinSpace, unlockPremium, refresh, guests]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside AppStoreProvider');
  return v;
}
