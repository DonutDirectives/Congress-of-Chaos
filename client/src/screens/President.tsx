import { useMemo } from 'react';
import { socket } from '../api/socket';

export default function President({ room }: { room: any }) {
  const currentPresidentId =
    room.order?.[(room.presidentIndex ?? 0) % (room.order?.length ?? 1)];
  const isPresident = socket.id === currentPresidentId;

  const presName = useMemo(
    () => room.players.find((p: any) => p.id === currentPresidentId)?.name || '—',
    [room, currentPresidentId]
  );

  const card = room?.draft?.billCard || null;
  const amended = room?.draft?.amendment === 'AMEND';

  const fileAs = (val: 'good' | 'bad') => {
    if (!isPresident) return;
    socket.emit('bill:presidentSign', { code: room.code, fileAs: val }, (res: any) => {
      if (res?.error) alert(res.error);
    });
  };

  if (!isPresident) {
    return (
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>President Reviewing…</h2>
        <p>Waiting for <b>{presName}</b> (President) to sign the bill.</p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>You are the PRESIDENT</h2>

      <div className="card" style={{ marginTop: 8 }}>
        <div className="card-title">{card?.title || 'Bill'}</div>
        <div className="card-body">
          <p>{card?.description || '—'}</p>
          {amended && card?.amendmentLine && (
            <p style={{ marginTop: 10, paddingTop: 8, borderTop: '1px dashed #2b3b61' }}>
              <b>Amendment (flip):</b> {card.amendmentLine}
            </p>
          )}
        </div>
      </div>

      <p style={{ marginTop: 8 }}>
        File this as <b>GOOD</b> or <b>BAD</b> on the tracker:
      </p>

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn" onClick={() => fileAs('good')}>File as GOOD</button>
        <button className="btn" onClick={() => fileAs('bad')}>File as BAD</button>
      </div>
    </div>
  );
}
