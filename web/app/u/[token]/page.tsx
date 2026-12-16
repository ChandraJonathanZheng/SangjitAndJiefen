import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getInvite, webPhoto, type Invite } from '@/lib/api';
import { qrPath } from '@/lib/qr';

import { RsvpForm } from './RsvpForm';

type Props = { params: Promise<{ token: string }> };

const coupleNames = (i: Invite) => i.invitation.names || [i.nameA, i.nameB].filter(Boolean).join(' & ');

// WhatsApp builds the link preview from these tags, so the page is rendered on the server.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const inv = await getInvite((await params).token);
  if (!inv) return { title: 'Undangan tidak ditemukan' };
  const title = `${inv.invitation.title || 'Undangan pernikahan'} · ${coupleNames(inv)}`;
  const description = `Untuk ${inv.guest.name}. ${[inv.invitation.date, inv.invitation.time].filter(Boolean).join(', ')}`;
  const image = webPhoto(inv.invitation.photo) || '/og.png';
  return {
    title,
    description,
    openGraph: { title, description, images: [image], type: 'website' },
  };
}

export default async function InvitationPage({ params }: Props) {
  const { token } = await params;
  const inv = await getInvite(token);
  if (!inv) notFound();
  const { invitation: v, guest } = inv;
  const names = coupleNames(inv);
  const order = (v.order ?? ['intro', 'event', 'qr']).filter((k) => k !== 'qr' || v.showQr !== false);
  const cover = webPhoto(v.photo);
  const mapsUrl = inv.venue.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${inv.venue.name} ${inv.venue.address}`)}` : '';
  const qrText = `SANGJIT ${guest.code} ${guest.name} (${guest.pax} orang)`;

  return (
    <main>
      <header className="cover">
        {cover ? <img src={cover} alt="" /> : null}
        <span className="seal" aria-hidden="true">囍</span>
        <div className="plate">
          <p>{v.title || 'Undangan pernikahan'}</p>
          <h1>{names}</h1>
        </div>
      </header>

      <div className="body">
        <div className="to">
          <small>Kepada Yth.</small>
          <strong>{guest.name}</strong>
        </div>

        {order.map((k) => {
          if (k === 'intro') return (
            <section key={k} className="block">
              {v.opening ? <p style={{ margin: 0 }}>{v.opening}</p> : null}
              {v.parentsA ? <p className="muted" style={{ margin: 0 }}>{`Putra dari ${v.parentsA}`}</p> : null}
              {v.parentsB ? <p className="muted" style={{ margin: 0 }}>{`Putri dari ${v.parentsB}`}</p> : null}
            </section>
          );
          if (k === 'event') return (
            <section key={k} className="block">
              <span className="hz" aria-hidden="true">宴客</span>
              <h2>{v.date}</h2>
              <p style={{ margin: 0 }}>{v.time}</p>
              {inv.venue.name ? <strong>{inv.venue.name}</strong> : null}
              {inv.venue.address ? <p className="muted" style={{ margin: 0 }}>{inv.venue.address}</p> : null}
              {mapsUrl ? <a className="maps" href={mapsUrl} target="_blank" rel="noopener noreferrer">Buka di Google Maps ↗</a> : null}
            </section>
          );
          if (k === 'qr') return (
            <section key={k} className="block qr">
              <svg viewBox="0 0 37 37" role="img" aria-label={`QR code tamu ${guest.code}`}>
                <rect width="37" height="37" fill="#ffffff" />
                <path d={qrPath(qrText)} fill="#231b17" />
              </svg>
              <span className="code">{`${guest.code} · ${guest.pax} orang`}</span>
              <span className="muted">Tunjukkan saat datang ke meja penerima tamu.</span>
            </section>
          );
          const sec = v.sections?.find((x) => `sec:${x.id}` === k);
          if (!sec || (!sec.body && !webPhoto(sec.photo))) return null;
          return (
            <section key={k} className="block">
              <h2>{sec.title}</h2>
              {webPhoto(sec.photo) ? <img src={webPhoto(sec.photo)} alt="" /> : null}
              {sec.body ? <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{sec.body}</p> : null}
            </section>
          );
        })}

        {guest.arrived ? null : <RsvpForm token={token} guest={guest} />}

        <footer className="foot">
          <span className="hz" aria-hidden="true">囍</span>
          <span className="muted">{names}</span>
        </footer>
      </div>
    </main>
  );
}
