import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { API_URL, ApiError, authApi, type Me, type TokenResponse } from './api';
import { appleCredential, googleIdToken, googleSignOut } from './providers';
import { clearSession, isExpiring, loadSession, saveSession, toSession, type Session } from './session';

type Status = 'loading' | 'signedOut' | 'signedIn';

type Auth = {
  status: Status;
  user: Me | null;
  provider: Session['provider'] | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
  // fetch for our API with a fresh access token; retries once after a refresh on 401.
  authFetch: (path: string, init?: RequestInit) => Promise<Response>;
};

const Ctx = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<Me | null>(null);
  const [provider, setProvider] = useState<Session['provider'] | null>(null);
  const session = useRef<Session | null>(null);
  const refreshing = useRef<Promise<Session | null> | null>(null);

  const end = useCallback(async () => {
    session.current = null;
    await clearSession();
    setUser(null);
    setProvider(null);
    setStatus('signedOut');
  }, []);

  // One refresh at a time: parallel requests share the same promise (like a lock around token renewal).
  const refresh = useCallback(async (): Promise<Session | null> => {
    const cur = session.current;
    if (!cur) return null;
    if (!refreshing.current) {
      refreshing.current = authApi
        .refresh(cur.refreshToken)
        .then(async (t) => {
          const next = toSession(t, cur.provider, cur.user);
          session.current = next;
          await saveSession(next);
          return next;
        })
        .catch(async (e) => {
          // A rejected refresh token means the session is over; a network error does not.
          if (e instanceof ApiError && e.status === 401) await end();
          return null;
        })
        .finally(() => { refreshing.current = null; });
    }
    return refreshing.current;
  }, [end]);

  const begin = useCallback(async (t: TokenResponse, provider: Session['provider']) => {
    const me = await authApi.me(t.accessToken);
    const s = toSession(t, provider, me);
    session.current = s;
    await saveSession(s);
    setUser(me);
    setProvider(provider);
    setStatus('signedIn');
  }, []);

  // Restore on launch. Offline with a saved session: stay signed in, profile loads later.
  useEffect(() => {
    (async () => {
      const saved = await loadSession();
      if (!saved) return setStatus('signedOut');
      session.current = saved;
      const s = isExpiring(saved) ? await refresh() : saved;
      if (!session.current) return; // refresh rejected → already signed out
      try {
        const me = await authApi.me((s ?? saved).accessToken);
        session.current = { ...(session.current ?? saved), user: me };
        await saveSession(session.current);
        setUser(me);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return end();
        if (!saved.user) return end(); // never fetched a profile: cannot tell whose data to open
        setUser(saved.user);
      }
      setProvider(saved.provider);
      setStatus('signedIn');
    })();
  }, [refresh, end]);

  const authFetch = useCallback(async (path: string, init: RequestInit = {}) => {
    let s = session.current;
    if (s && isExpiring(s)) s = await refresh();
    if (!s) throw new ApiError(401, 'Sesi berakhir. Silakan masuk lagi.');
    const call = (tok: string) => fetch(`${API_URL}${path}`, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${tok}` } });
    let res = await call(s.accessToken);
    if (res.status === 401) {
      const r = await refresh();
      if (r) res = await call(r.accessToken);
    }
    return res;
  }, [refresh]);

  const value = useMemo<Auth>(() => ({
    status,
    user,
    provider,
    signInWithEmail: async (email, password) => begin(await authApi.login(email.trim(), password), 'email'),
    register: async (email, password) => {
      await authApi.register(email.trim(), password);
      await begin(await authApi.login(email.trim(), password), 'email');
    },
    signInWithGoogle: async () => begin(await authApi.google(await googleIdToken()), 'google'),
    signInWithApple: async () => {
      const c = await appleCredential();
      await begin(await authApi.apple(c.identityToken, c.rawNonce, c.fullName), 'apple');
    },
    signOut: async () => {
      if (session.current?.provider === 'google') await googleSignOut();
      await end();
    },
    authFetch,
  }), [status, user, provider, begin, end, authFetch]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
