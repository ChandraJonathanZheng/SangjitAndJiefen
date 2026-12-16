import type { Guest, Role } from '@/store/types';

export const guestCode = (g: Pick<Guest, 'code'>) => g.code;

// The invitation website (web/ folder, deployed to Vercel or Netlify).
export const INVITE_URL = (process.env.EXPO_PUBLIC_INVITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const inviteLink = (g: Pick<Guest, 'token'>) => `${INVITE_URL}/u/${g.token}`;

// Indonesian numbers: 08xx → 628xx. Returns '' when too short to be a number.
export const waNumber = (v?: string) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  return d.length >= 10 ? d : '';
};

// Greeting follows the time in WIB (UTC+7), not the phone's time zone.
export const greeting = (now = new Date()) => {
  const h = (now.getUTCHours() + 7) % 24;
  if (h >= 4 && h < 11) return 'pagi';
  if (h >= 11 && h < 18) return 'siang';
  return 'malam';
};

export const waMessage = (g: Guest, role: Role, nameA: string, nameB: string) =>
  `Selamat ${greeting()}\n` +
  (role === 'wanita' ? `Saya dan calon suami ${nameA}` : `Saya dan calon istri ${nameB}`) +
  `, mau mengundang ${g.name} ke resepsi pernikahan kami.\nBerikut undangan digital yang sudah kami siapkan ya. Mohon konfirmasi kehadiran lewat link ini:\n${inviteLink(g)}\n\nTerima kasih`;

export const waUrl = (g: Guest, role: Role, nameA: string, nameB: string) =>
  `https://wa.me/${waNumber(g.wa)}?text=${encodeURIComponent(waMessage(g, role, nameA, nameB))}`;

export const qrPayload = (g: Guest) => `SANGJIT ${guestCode(g)} ${g.name} (${g.pax} orang)`;
