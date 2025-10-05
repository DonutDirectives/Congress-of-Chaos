import { useMemo, useState } from 'react';
import { socket } from '../api/socket';

export default function Nomination({ room }: { room: any }) {
  const players = room.players || [];
  const presidentId = room.order?.[ (room.presidentIndex ?? 0) % (room.order?.length ?? 1) ];
  const isPresident = socket.id === presidentId;

  // sensible defaults: first two non-president players
  const nonPres = useMemo(() => players.filter((p:any) => p.id !== presidentId), [players, presidentId]);
  const [authorId, setAuthorId] = useState<string>(nonPres[0]?.id || '');
  const [sponsorId, setSponsorId] = useState<string>(nonPres[1]?.id || '');

  const submit = () => {
    if (!authorId || !sponsorId || authorId === sponsorId) return alert('Pick two different players.');
    socket.emit('room:nominate', { code: room.code, authorId, sponsorId }, (res:any) => {
      if (res?.error) alert(res.error);
    });
  };

  if (!isPresident) {
    const presName = players.find((p:any)=>p.id===presidentId)?.name || '—';
    return (
      <div className="panel" style={{ marginTop: 12 }}>
        <h2>Nomination</h2>
        <p>Waiting for <b>{presName}</b> (President) to nominate an Author and Sponsor…</p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Nomination (President)</h2>
      <div style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
        <label>
          <div><b>Author</b></div>
          <select value={authorId} onChange={(e)=>setAuthorId(e.target.value)}>
            <option value="" disabled>Choose author…</option>
            {players.filter((p:any)=>p.id!==presidentId).map((p:any)=>(
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>

        <label>
          <div><b>Sponsor</b></div>
          <select value={sponsorId} onChange={(e)=>setSponsorId(e.target.value)}>
            <option value="" disabled>Choose sponsor…</option>
            {players.filter((p:any)=>p.id!==presidentId && p.id!==authorId).map((p:any)=>(
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>

        <button className="btn" onClick={submit}>Send Nomination to Vote</button>
      </div>
    </div>
  );
}
