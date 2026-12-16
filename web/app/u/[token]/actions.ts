'use server';

import { postRsvp, validToken, type InviteGuest } from '@/lib/api';

export type RsvpState = { status: 'idle' | 'saved' | 'error'; message?: string; guest?: InviteGuest };

// Runs on the web server, so the browser only ever talks to this site (no CORS, API stays hidden).
export async function submitRsvp(token: string, _prev: RsvpState, form: FormData): Promise<RsvpState> {
  if (!validToken(token)) return { status: 'error', message: 'Link undangan tidak berlaku.' };
  const attending = form.get('attending');
  if (attending !== 'yes' && attending !== 'no') return { status: 'error', message: 'Pilih hadir atau tidak hadir dulu.' };
  const note = String(form.get('note') ?? '').slice(0, 300);
  const pax = Number(form.get('pax') ?? 0) || undefined;

  try {
    const r = await postRsvp(token, attending === 'yes' ? { attending: true, pax, note } : { attending: false, note });
    if (r.ok) return { status: 'saved', guest: r.guest };
    if (r.status === 429) return { status: 'error', message: 'Terlalu sering. Coba lagi sebentar.' };
    if (r.status === 404) return { status: 'error', message: 'Undangan ini sudah tidak berlaku.' };
    return { status: 'error', message: 'Konfirmasi belum bisa dikirim. Cek isian lalu coba lagi.' };
  } catch {
    return { status: 'error', message: 'Server sedang tidak bisa dihubungi. Coba lagi sebentar.' };
  }
}
