import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { AppState } from './types';

const STORAGE_KEY = 'sangjit.state.v1';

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
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...initialState, ...(JSON.parse(raw) as Partial<AppState>) });
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const update = useCallback<Update>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  const value = useMemo(() => ({ state, update, ready, reset }), [state, update, ready, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside AppStoreProvider');
  return v;
}
