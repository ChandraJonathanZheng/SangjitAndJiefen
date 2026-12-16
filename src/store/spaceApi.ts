// Client for the "Rumah Pernikahan" endpoints (backend/Sangjit.Api/Spaces/SpaceEndpoints.cs).
// Every call goes through authFetch, so the server always knows which account (and space) it is.
import { ApiError, readError } from '@/auth/api';

import type { Guest, GuestSide, Role, SharedState } from './types';

export type Member = { email: string; role: Role; me: boolean };
export type SpaceDto = {
  id: string;
  inviteCode: string;
  premium: boolean;
  role: Role;
  members: Member[];
  state: Partial<SharedState>;
  version: number;
};
export type GuestInput = { name: string; side: GuestSide; pax: number; wa: string };
export type CheckInResult = { status: 'ok' | 'already'; guest: Guest };

export type AuthFetch = (path: string, init?: RequestInit) => Promise<Response>;

const OFFLINE = 'Tidak bisa terhubung ke server. Cek koneksi internet.';

async function call<T>(f: AuthFetch, method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await f(path, {
      method,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, OFFLINE);
  }
  if (!res.ok) throw await readError(res);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const spaceApi = (f: AuthFetch) => ({
  // null = this account has no wedding yet (go to onboarding)
  get: async (): Promise<SpaceDto | null> => {
    try {
      return await call<SpaceDto>(f, 'GET', '/space');
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  },
  create: (role: Role) => call<SpaceDto>(f, 'POST', '/space', { role }),
  join: (code: string) => call<SpaceDto>(f, 'POST', '/space/join', { code }),
  patch: (patch: Record<string, unknown>) => call<{ version: number }>(f, 'PATCH', '/space/state', patch),
  devUnlockPremium: () => call<{ premium: boolean }>(f, 'POST', '/space/premium/dev-unlock'),

  guests: () => call<Guest[]>(f, 'GET', '/space/guests'),
  addGuest: (g: GuestInput) => call<Guest>(f, 'POST', '/space/guests', g),
  editGuest: (id: string, g: GuestInput) => call<Guest>(f, 'PUT', `/space/guests/${id}`, g),
  removeGuest: (id: string) => call<void>(f, 'DELETE', `/space/guests/${id}`),
  markSent: (id: string) => call<Guest>(f, 'POST', `/space/guests/${id}/sent`),
  checkIn: (code: string) => call<CheckInResult>(f, 'POST', '/space/checkin', { code }),
});

export type SpaceApi = ReturnType<typeof spaceApi>;
