// Derived values. Kept out of components so screens stay declarative and this stays testable.
import { isItemDone, requiredItems } from '@/data/seserahan';
import { sampleDates, type Shio } from '@/data/shio';
import { stageComplete, stages } from '@/data/stages';
import { fmtDay, fromIso, lunarOf } from '@/lib/format';

import type { AppState, ParentId } from './types';

export const PARENT_LABELS: Record<ParentId, string> = {
  ap: 'Ayah pria', ip: 'Ibu pria', aw: 'Ayah wanita', iw: 'Ibu wanita',
};

export function sangjitProgress(s: AppState) {
  const all = requiredItems();
  const done = all.filter((x) => isItemDone(x, s.done)).length;
  return { done, total: all.length, complete: done === all.length };
}

// Everyone whose shio is checked for ciong: the couple and living parents.
export function peopleShio(s: AppState): { who: string; shio: Shio }[] {
  const ps = (Object.keys(PARENT_LABELS) as ParentId[])
    .filter((id) => !s.parents[id].dead)
    .map((id) => ({ who: PARENT_LABELS[id].toLowerCase(), shio: s.parents[id].shio }));
  return [{ who: s.nameA, shio: s.shioA }, { who: s.nameB, shio: s.shioB }, ...ps];
}

export function rankedDates(s: AppState) {
  const people = peopleShio(s);
  return sampleDates
    .map((d) => {
      const hits = people.filter((p) => p.shio === d.clash).map((p) => p.who);
      return { ...d, warn: hits.length ? `Ciong dengan shio ${d.clash} (${hits.join(', ')})` : '' };
    })
    .sort((a, b) => Number(!!a.warn) - Number(!!b.warn));
}

export function sangjitDay(s: AppState) {
  if (!s.sangjitDate) return null;
  const d = fromIso(s.sangjitDate);
  const sample = sampleDates.find((x) => x.id === s.sangjitDatePick);
  return { label: sample ? sample.day : fmtDay(d), lunar: sample ? sample.lunar : lunarOf(d) };
}

export function weddingProgress(s: AppState) {
  const firstOpen = s.sangjitDone ? stages.findIndex((st) => !st.optional && !stageComplete(st, s.done)) : -1;
  return { firstOpen, allDone: s.sangjitDone && firstOpen === -1 };
}

export function headerLine(s: AppState) {
  const day = sangjitDay(s);
  if (!day) return 'Tanggal sangjit belum dipilih';
  if (weddingProgress(s).allDone) return 'Pernikahan selesai';
  return s.sangjitDone ? 'Menuju hari H' : `Sangjit · ${day.label}`;
}

export function seats(s: AppState) {
  const pax = s.guests.reduce((a, g) => a + g.pax, 0);
  const cap = parseInt(s.venue.capacity, 10) || 0;
  const left = cap - pax;
  // No capacity filled in yet means no limit, not "full".
  const arrivedPax = s.guests.reduce((a, g) => a + (g.arrivedAt ? g.pax : 0), 0);
  return { pax, cap, arrivedPax, left: cap > 0 ? left : null, canAdd: cap === 0 || left > 0, sent: s.guests.filter((g) => g.sent).length };
}

// Check-in time as shown on the guestbook: "19.05", in the phone's time zone.
export const arrivedHHMM = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};
