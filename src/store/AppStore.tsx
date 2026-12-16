import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AppState } from './types';

// Wedding data is kept per account, so two people signing in on one phone never see each other's data.
const storageKey = (userId: string) => `sangjit.state.v1.${userId}`;

export const initialState: AppState = {
  onboarded: false,
  role: 'pria',
  nameA: 'Andi',
  nameB: 'Mei',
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
  premium: false,
  guests: [
    { id: 1, name: 'Koh Budi Santoso', side: 'pria', pax: 2, sent: true, wa: '' },
    { id: 2, name: 'Tante Lina Wijaya', side: 'wanita', pax: 2, sent: true, wa: '' },
    { id: 3, name: 'Om Hendra sekeluarga', side: 'pria', pax: 3, sent: false, wa: '' },
  ],
  nextGuestId: 5,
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
  invitationDraft: null,
  nextSectionId: 2,
};

type Update = (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
type Store = { state: AppState; update: Update; ready: boolean; reset: () => void };

const Ctx = createContext<Store | null>(null);

// One small store for the whole app, saved to the device on every change.
// Like a single in-memory "table" that is flushed to disk; swap for an API client later.
// The provider stays mounted across sign-in/sign-out (the router's Stack lives inside it)
// and swaps to the signed-in account's saved data when userId changes.
type Loaded = { userId: string; state: AppState };

export function AppStoreProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    AsyncStorage.getItem(storageKey(userId))
      .then((raw) => (raw ? { ...initialState, ...(JSON.parse(raw) as Partial<AppState>) } : initialState))
      .catch(() => initialState)
      .then((state) => { if (!cancelled) setLoaded({ userId, state }); });
    return () => { cancelled = true; };
  }, [userId]);

  // Only the current account's data counts; anything else is a leftover from the previous account.
  const ready = !!userId && loaded?.userId === userId;
  const state = ready ? loaded!.state : initialState;

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(storageKey(loaded.userId), JSON.stringify(loaded.state)).catch(() => {});
  }, [loaded]);

  const update = useCallback<Update>((patch) => {
    setLoaded((l) => (l ? { ...l, state: { ...l.state, ...(typeof patch === 'function' ? patch(l.state) : patch) } } : l));
  }, []);

  const reset = useCallback(() => setLoaded((l) => (l ? { ...l, state: initialState } : l)), []);

  const value = useMemo(() => ({ state, update, ready, reset }), [state, update, ready, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside AppStoreProvider');
  return v;
}
