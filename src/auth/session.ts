import * as SecureStore from 'expo-secure-store';

import type { Me, TokenResponse } from './api';

// Tokens live in the iOS Keychain / Android Keystore, never in AsyncStorage.
const KEY = 'sangjit.session.v1';

// `user` is the last profile we saw, so the app can open offline with the right account's data.
export type Session = { accessToken: string; refreshToken: string; expiresAt: number; provider: 'email' | 'google' | 'apple'; user?: Me };

export const toSession = (t: TokenResponse, provider: Session['provider'], user?: Me): Session => ({
  accessToken: t.accessToken,
  refreshToken: t.refreshToken,
  expiresAt: Date.now() + t.expiresIn * 1000,
  provider,
  user,
});

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export const saveSession = (s: Session) => SecureStore.setItemAsync(KEY, JSON.stringify(s));
export const clearSession = () => SecureStore.deleteItemAsync(KEY).catch(() => {});

// Refresh a minute early so a request never goes out with a token about to expire.
export const isExpiring = (s: Session) => s.expiresAt - Date.now() < 60_000;
