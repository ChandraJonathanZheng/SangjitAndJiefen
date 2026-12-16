// Server-side client for the public invitation endpoints (backend Spaces/InviteEndpoints.cs).
// Only runs on the web server; the API URL never reaches the guest's browser.
import 'server-only';

export type Section = { id: number; title: string; body: string; photo: string };
export type Invitation = {
  title?: string;
  names?: string;
  opening?: string;
  parentsA?: string;
  parentsB?: string;
  date?: string;
  time?: string;
  showQr?: boolean;
  photo?: string;
  sections?: Section[];
  order?: string[];
};
export type InviteGuest = { name: string; code: string; pax: number; attending: boolean | null; rsvpPax: number | null; rsvpNote: string | null; arrived: boolean };
export type Invite = { guest: InviteGuest; nameA: string; nameB: string; invitation: Invitation; venue: { name: string; address: string } };

const API = (process.env.SANGJIT_API_URL ?? 'http://localhost:5080').replace(/\/$/, '');

// Tokens are 12 lowercase letters/digits; anything else is not worth a round trip.
export const validToken = (t: string) => /^[a-z0-9]{8,16}$/.test(t);

export async function getInvite(token: string): Promise<Invite | null> {
  if (!validToken(token)) return null;
  const res = await fetch(`${API}/invite/${token}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Invite API ${res.status}`);
  return res.json();
}

export async function postRsvp(token: string, body: { attending: boolean; pax?: number; note?: string }) {
  const res = await fetch(`${API}/invite/${token}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!res.ok) return { ok: false as const, status: res.status };
  return { ok: true as const, guest: (await res.json()) as InviteGuest };
}

// Photos picked in the app are still local files on the phone until upload exists;
// only web URLs can be shown here.
export const webPhoto = (p?: string) => (p && /^https:\/\//.test(p) ? p : '');
