import { useEffect, useMemo, useState } from 'react';
import { socket } from '../api/socket';

type Player = { id: string; name: string; connected: boolean };
type Room = {
  code: string;
  hostId: string;
  players: Player[];
  started?: boolean;
  order?: string[];
  presidentIndex?: number;
  phase?: 'LOBBY'|'NOMINATION'|'VOTE'|'AUTHOR'|'SPONSOR'|'PRESIDENT'|'RESOLVE'|'GAMEOVER';
  nomination?: { authorId: string|null; sponsorId: string|null };
  votes?: Record<string, 'YES'|'NO'>;
  tracker?: { good: number; bad: number };
  winner?: 'Good'|'Bad'|null;
};

export default function RoomControls({ room }: { room: Room }) {
  const me = socket.id;
  const order = room.order || [];
  const presIndex = room.presidentIndex ?? 0;
  const presidentId = order.length ? order[presIndex % order.length] : undefined;
  const president = room.players.find(p => p.id === presidentId);
  const isPresident = presidentId === me;

  const [authorId, setAuthorId] = useState('');
  const [sponsorId, setSponsorId] = useState('');

  // anonymous vote state
  const [myVote, setMyVote] = useState<'YES'|'NO'|null>(null);
  const [progress, setProgress] = useState<{received:number,total:number}>({received:0,total:0});
  const [reveal, setReveal] = useState<{passed:boolean; reveal:{id:string;name:string;vote:string|null}[]; yes:number; no:number} | null>(null);

  useEffect(() => {
    const onProg = (p:any) => setProgress(p);
    const onReveal = (payload:any) => setReveal(payload);
    socket.on('vote:progress', onProg);
    socket.on('vote:reveal', onReveal);
    return () => {
      socket.off('vote:progress', onProg);
      socket.off('vote:reveal', onReveal);
    };
  }, []);

  // reset between rounds
  useEffect(() => {
    if (room.phase === 'NOMINATION') {
      setMyVote(null);
      setReveal(null);
      setProgress({received:0,total:0});
      setAuthorId('');
      setSponsorId('');
    }
  }, [room.phase]);

  const nominate = () => {
    if (!authorId || !sponsorId || authorId === sponsorId) {
      alert('Pick two different players.');
      return;
    }
    socket.emit('room:nominate', { code: room.code, authorId, sponsorId }, (res: any) => {
      if (res?.error) alert(res.error);
    });
  };

  const vote = (choice: 'YES'|'NO') => {
    if (myVote) return;
    setMyVote(choice);
    socket.emit('room:vote', { code: room.code, vote: choice }, (res: any) => {
      if (res?.error && res.error !== 'ALREADY_VOTED') alert(res.error);
    });
  };

  return (
    <div style={{ padding: 12, border: '1px solid #2b3b61', borderRadius: 8, marginTop: 12 }}>
      <div><b>Phase:</b> {room.phase}</div>
      <div style={{ marginTop: 4 }}><b>President:</b> { president ? president.name : '—' }</div>
      <div style={{ marginTop: 4 }}><b>Tracker:</b> Good {room.tracker?.good ?? 0} • Bad {room.tracker?.bad ?? 0}</div>
      {room.phase === 'GAMEOVER' && (
        <div style={{ marginTop: 8, padding: 8, border: '1px solid #3c9950', borderRadius: 8, background:'#102516', color:'#dfffe7' }}>
          <b>GAME OVER — Winner: {room.winner}</b>
        </div>
      )}

      {room.phase === 'NOMINATION' && isPresident && (
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6 }}>Nominate Author & Sponsor</div>
          <select value={authorId} onChange={e => setAuthorId(e.target.value)} style={{ marginRight: 8 }}>
            <option value="">Author…</option>
            {room.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={sponsorId} onChange={e => setSponsorId(e.target.value)} style={{ marginRight: 8 }}>
            <option value="">Sponsor…</option>
            {room.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={nominate} disabled={room.phase==='GAMEOVER'} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #2b3b61', background:'#1a2340', color:'#e6ecff' }}>
            Nominate
          </button>
        </div>
      )}

      {room.phase === 'NOMINATION' && !isPresident && (
        <div style={{ marginTop: 8 }}>Waiting for the President to nominate…</div>
      )}

      {room.phase === 'VOTE' && (
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6 }}>
            <b>Nominees:</b>{' '}
            {room.players.find(p=>p.id===room.nomination?.authorId)?.name || '—'} (Author) &{' '}
            {room.players.find(p=>p.id===room.nomination?.sponsorId)?.name || '—'} (Sponsor)
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
            <button
              onClick={() => vote('YES')}
              disabled={!!myVote || room.phase==='GAMEOVER'}
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #2b3b61', background: myVote==='YES'?'#15321a':'#1a2340', color:'#e6ecff' }}
            >
              Vote YES
            </button>
            <button
              onClick={() => vote('NO')}
              disabled={!!myVote || room.phase==='GAMEOVER'}
              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #2b3b61', background: myVote==='NO'?'#3a1521':'#1a2340', color:'#e6ecff' }}
            >
              Vote NO
            </button>
            <div><b>Votes received:</b> {progress.received}/{progress.total}</div>
          </div>

          {/* No per-player breakdown during VOTE */}
        </div>
      )}

      {(room.phase === 'RESOLVE' && reveal) && (
        <div style={{ marginTop: 12, padding: 8, border:'1px dashed #2b3b61', borderRadius:8 }}>
          <div style={{ marginBottom:6 }}>
            <b>Vote Result:</b> {reveal.passed ? 'PASSED ✅' : 'FAILED ❌'} — YES {reveal.yes} • NO {reveal.no}
          </div>
          <div><b>Votes by player (revealed):</b></div>
          <ul style={{ margin:0, paddingLeft:18 }}>
            {reveal.reveal.map((r) => (
              <li key={r.id}>
                {r.name} — {r.vote ?? '—'}
              </li>
            ))}
          </ul>
        </div>
      )}

      {room.phase === 'RESOLVE' && !reveal && (
        <div style={{ marginTop: 8 }}>Tallying…</div>
      )}
    </div>
  );
}
