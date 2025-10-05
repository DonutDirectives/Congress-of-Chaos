import { useMemo } from 'react';
import { socket } from '../api/socket';

export default function Sponsor({ room }: { room: any }) {
  const sponsorId = room?.nomination?.sponsorId;
  const isSponsor = socket.id === sponsorId;

  const sponsorName = useMemo(
    () => room.players.find((p: any) => p.id === sponsorId)?.name || '—',
    [room, sponsorId]
  );

  const choose = (amend: 'AMEND' | 'NOAMEND') => {
    if (!isSponsor) return;
    socket.emit('bill:sponsorChoice', { code: room.code, amend }, (res: any) => {
      if (res?.error) alert(res.error);
    });
  };

  if (!isSponsor) {
    return (
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Sponsor Considering…</h2>
        <p>Waiting for <b>{sponsorName}</b> to pick <b>Amend</b> or <b>Don’t Amend</b>.</p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>You are the SPONSOR</h2>
      <p>Do you want to <b>Amend</b> (flip polarity) or <b>Don’t Amend</b>?</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button className="btn" onClick={() => choose('AMEND')}>Amend (flip)</button>
        <button className="btn" onClick={() => choose('NOAMEND')}>Don’t Amend</button>
      </div>
      <p style={{ marginTop: 8, opacity: 0.85 }}>
        (When you choose, the exact policy card is drawn and shown to the President.)
      </p>
    </div>
  );
}
