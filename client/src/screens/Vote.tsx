import { useEffect, useState } from 'react';
import { socket } from '../api/socket';

export default function Vote({ room }: { room: any }) {
  const [voted, setVoted] = useState<null|'YES'|'NO'>(null);
  const [progress, setProgress] = useState<{received:number; total:number}|null>(null);

  useEffect(()=>{
    const onProg = (p:any)=> setProgress(p);
    socket.on('vote:progress', onProg);
    socket.on('vote:reveal', ()=> setVoted(null)); // reset after reveal
    return ()=> {
      socket.off('vote:progress', onProg);
      socket.off('vote:reveal');
    };
  },[]);

  const cast = (vote:'YES'|'NO')=>{
    if (voted) return;
    socket.emit('room:vote', { code: room.code, vote }, (res:any)=>{
      if (res?.error && res.error !== 'ALREADY_VOTED') alert(res.error);
      else setVoted(vote);
    });
  };

  const nom = room.nomination;
  const authorName = room.players.find((p:any)=>p.id===nom?.authorId)?.name || '—';
  const sponsorName = room.players.find((p:any)=>p.id===nom?.sponsorId)?.name || '—';

  return (
    <div className="panel" style={{ marginTop: 12 }}>
      <h2>Table Vote</h2>
      <p>Approve this nomination?</p>
      <ul style={{ marginTop: 6 }}>
        <li><b>Author:</b> {authorName}</li>
        <li><b>Sponsor:</b> {sponsorName}</li>
      </ul>

      <div style={{ display:'flex', gap:10, marginTop:12 }}>
        <button className="btn" disabled={!!voted} onClick={()=>cast('YES')}>Vote YES</button>
        <button className="btn" disabled={!!voted} onClick={()=>cast('NO')}>Vote NO</button>
      </div>

      <div style={{ marginTop:8, opacity:0.85 }}>
        {progress ? (
          <span>Votes: {progress.received} / {progress.total}</span>
        ) : (
          <span>Waiting for votes…</span>
        )}
        {voted && <span style={{ marginLeft:10 }}>(You voted {voted})</span>}
      </div>
    </div>
  );
}
