// Pure helpers for the write-behind sync in AppStore. No React, so they are easy to test.
import type { SharedState } from './types';

// What changed between two shared states, in the shape PATCH /space/state expects.
// "done" (checklist ticks) is sent per key so two people ticking at once both count.
export function diff(a: SharedState, b: SharedState): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(b) as (keyof SharedState)[]) {
    if (a[k] === b[k]) continue;
    if (k === 'done') {
      const ticks: Record<string, boolean | null> = {};
      for (const t of new Set([...Object.keys(a.done), ...Object.keys(b.done)])) {
        if (a.done[t] !== b.done[t]) ticks[t] = b.done[t] ?? null;
      }
      if (Object.keys(ticks).length) out.done = ticks;
    } else {
      out[k] = b[k];
    }
  }
  return out;
}

// Newer patch wins; ticks are merged key by key.
export function mergePatch(older: Record<string, unknown>, newer: Record<string, unknown>) {
  const out = { ...older, ...newer };
  if (older.done && newer.done) out.done = { ...(older.done as object), ...(newer.done as object) };
  return out;
}

// Server state with our not-yet-sent edits laid on top.
export function applyPending(shared: SharedState, pending: Record<string, unknown>): SharedState {
  const { done, ...rest } = pending as { done?: Record<string, boolean | null> } & Partial<SharedState>;
  const next = { ...shared, ...rest };
  if (done) {
    const d = { ...shared.done };
    for (const [k, v] of Object.entries(done)) {
      if (v === null) delete d[k];
      else d[k] = v;
    }
    next.done = d;
  }
  return next;
}
