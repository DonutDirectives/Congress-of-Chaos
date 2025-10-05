import { useMemo } from 'react';
import { socket } from '../api/socket';

export default function Author({ room }: { room: any }) {
  const authorId = room?.nomination?.authorId;
  const isAuthor = socket.id === authorId;

  const authorName = useMemo(
    () => room.players.find((p: any) => p.id === authorId)?.name || '—',
    [room, authorId]
  );

  const pick = (card: 'good' | 'bad') => {
    if (!isAuthor) return;
    socket.emit('bill:authorChoice', { code: room.code, card }, (res: any) => {
      if (res?.error) alert(res.error);
    });
  };

  if (!isAuthor) {
    return (
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Author Selecting…</h2>
        <p>Waiting for <b>{authorName}</b> to choose <b>GOOD</b> or <b>BAD</b> bill.</p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>You are the AUTHOR</h2>
      <p>Pick which type of bill to send to the President:</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button className="btn" onClick={() => pick('good')}>Submit GOOD bill</button>
        <button className="btn" onClick={() => pick('bad')}>Submit BAD bill</button>
      </div>
      <p style={{ marginTop: 8, opacity: 0.85 }}>
        (The exact funny policy is drawn on the Sponsor step; your choice sets the deck.)
      </p>
    </div>
  );
}

