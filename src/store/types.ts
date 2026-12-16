import type { Shio } from '@/data/shio';

export type Role = 'pria' | 'wanita';
export type GuestSide = 'pria' | 'wanita';

export type Guest = {
  id: number;
  name: string;
  side: GuestSide;
  pax: number;
  sent: boolean;
  wa: string;
  arrivedAt?: string; // "HH.MM" when checked in
};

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

export type AppState = {
  onboarded: boolean;
  role: Role;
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
  premium: boolean;
  guests: Guest[];
  nextGuestId: number;
  venue: Venue;
  invitation: Invitation;
  invitationDraft: Invitation | null; // open editor's unsaved copy
  nextSectionId: number;
};
