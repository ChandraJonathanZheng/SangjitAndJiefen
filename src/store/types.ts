import type { Shio } from '@/data/shio';

export type Role = 'pria' | 'wanita';
export type GuestSide = 'pria' | 'wanita';

// Guests live in their own server table (check-in happens from several phones at once).
export type Guest = {
  id: string;
  code: string; // AM-001, printed in the QR
  name: string;
  side: GuestSide;
  pax: number;
  sent: boolean;
  wa: string;
  arrivedAt: string | null; // ISO time of check-in
  token: string; // secret part of the invitation link
  attending: boolean | null; // RSVP from the invitation page, null = no answer yet
  rsvpPax: number | null;
  rsvpNote: string | null;
};

export type TimelineItem = { t: string; name: string };

export type Parent = { shio: Shio; dead: boolean };
export type ParentId = 'ap' | 'ip' | 'aw' | 'iw';

export type Venue = {
  name: string;
  address: string;
  meal: 'meja' | 'buffet';
  capacity: string;
  perTable: string;
  decorFrom: string;
  picName: string;
  picPhone: string;
};

export type InvSection = { id: number; title: string; body: string; photo: string };
export type InvModule = 'intro' | 'event' | 'qr' | `sec:${number}`;

export type Invitation = {
  title: string;
  names: string; // empty = "{nameA} & {nameB}"
  opening: string;
  parentsA: string;
  parentsB: string;
  date: string;
  time: string;
  showQr: boolean;
  photo: string;
  sections: InvSection[];
  order: InvModule[];
};

// Planning data shared by the couple through their "Rumah Pernikahan" on the server.
export type SharedState = {
  onboarded: boolean;
  nameA: string; // groom
  nameB: string; // bride
  shioA: Shio;
  shioB: Shio;
  parents: Record<ParentId, Parent>;
  sangjitDate: string | null; // ISO date
  sangjitDatePick: string | null; // id from sampleDates, or 'custom'
  done: Record<string, boolean>;
  sangjitDone: boolean;
  peek: boolean;
  nominalSusu: string;
  jam: string; // sangjit start time
  lokasi: string;
  alamat: string;
  sjTl: TimelineItem[];
  venue: Venue;
  invitation: Invitation;
  nextSectionId: number;
};

export type AppState = SharedState & {
  role: Role; // from this account's membership
  premium: boolean; // per wedding, set by the server
  guests: Guest[];
  invitationDraft: Invitation | null; // open editor's unsaved copy, this phone only
};
