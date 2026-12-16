'use client';

import { useActionState, useState } from 'react';

import type { InviteGuest } from '@/lib/api';

import { submitRsvp, type RsvpState } from './actions';

// The inputs are remounted from the saved answer after each submit (key below). React resets a
// form once its action finishes; without the remount it would snap back to the old answer.
function Fields({ guest, current, pending }: { guest: InviteGuest; current: InviteGuest; pending: boolean }) {
  const initial = current.attending === true ? 'yes' : current.attending === false ? 'no' : '';
  const [choice, setChoice] = useState<'yes' | 'no' | ''>(initial);
  const answered = current.attending !== null;
  return (
    <>
      <div className="choice" role="radiogroup" aria-label="Kehadiran">
        <label>
          <input type="radio" name="attending" value="yes" defaultChecked={initial === 'yes'} onChange={() => setChoice('yes')} />
          Hadir
        </label>
        <label>
          <input type="radio" name="attending" value="no" defaultChecked={initial === 'no'} onChange={() => setChoice('no')} />
          Tidak hadir
        </label>
      </div>
      {choice === 'yes' && guest.pax > 1 ? (
        <label className="field">
          Jumlah yang datang
          <select name="pax" defaultValue={String(current.rsvpPax ?? guest.pax)}>
            {Array.from({ length: guest.pax }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{`${n} orang`}</option>)}
          </select>
        </label>
      ) : choice === 'yes' ? <input type="hidden" name="pax" value="1" /> : null}
      <label className="field">
        Ucapan untuk pengantin (opsional)
        <textarea name="note" maxLength={300} defaultValue={current.rsvpNote ?? ''} />
      </label>
      <button className="btn" type="submit" disabled={!choice || pending}>{pending ? 'Mengirim…' : answered ? 'Simpan perubahan' : 'Kirim konfirmasi'}</button>
    </>
  );
}

export function RsvpForm({ token, guest }: { token: string; guest: InviteGuest }) {
  const [state, action, pending] = useActionState<RsvpState, FormData>(submitRsvp.bind(null, token), { status: 'idle' });
  const current = state.guest ?? guest;
  const key = `${current.attending}-${current.rsvpPax}-${current.rsvpNote}`;

  return (
    <section className="block rsvp" aria-labelledby="rsvp-title">
      <h2 id="rsvp-title">Konfirmasi kehadiran</h2>
      {current.attending !== null && state.status !== 'saved' ? (
        <p className="muted" style={{ margin: 0 }}>
          {current.attending ? `Kamu sudah konfirmasi hadir, ${current.rsvpPax} orang.` : 'Kamu sudah konfirmasi tidak hadir.'} Bisa diubah di bawah.
        </p>
      ) : null}
      <form action={action}>
        <Fields key={key} guest={guest} current={current} pending={pending} />
        <p role="status" aria-live="polite" className={state.status === 'error' ? 'err' : 'done'} style={{ margin: 0 }}>
          {state.status === 'saved'
            ? (state.guest?.attending ? `Terima kasih, sampai jumpa! (${state.guest.rsvpPax} orang)` : 'Terima kasih sudah mengabari.')
            : state.status === 'error' ? state.message : ''}
        </p>
      </form>
    </section>
  );
}
