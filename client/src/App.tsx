import { useEffect, useState } from 'react';
import { socket } from './api/socket';
import Lobby from './screens/Lobby';
import Role from './screens/Role';
import Author from './screens/Author';
import Sponsor from './screens/Sponsor';
import President from './screens/President';
import VoteReveal from './components/VoteReveal';
import PolicyReveal from './components/PolicyReveal';
import Nomination from './screens/Nomination';
import Vote from './screens/Vote';

type Player = { id: string; name: string; connected: boolean };
type Room = {
  code: string;
  hostId: string;
  players: Player[];
  started?: boolean;
  phase?: 'LOBBY'|'NOMINATION'|'VOTE'|'AUTHOR'|'SPONSOR'|'PRESIDENT'|'RESOLVE'|'GAMEOVER';
  order?: string[];
  presidentIndex?: number;
  tracker?: { good: number; bad: number };
  winner?: 'Good'|'Bad'|null;
  nomination?: { authorId: string|null; sponsorId: string|null };
  draft?: { bill?: 'good'|'bad'|null; amendment?: 'AMEND'|'NOAMEND'|null; billCard?: any|null };
  history?: Array<{ title: string; filedAs: 'good'|'bad'; trueType: 'good'|'bad'; amended: boolean; authorName: string; sponsorName: string; presidentName: string; round: number }>;
};

export default function App() {
  const [room, setRoom] = useState<Room | null>(null);
  const [myRole, setMyRole] = useState<string>('');
  const [voteReveal, setVoteReveal] = useState<any>(null);
  const [policyReveal, setPolicyReveal] = useState<any>(null);

  useEffect(() => {
    socket.on('room:state', (r: Room) => setRoom(r));
    socket.on('role:dm', ({ role }: { role: string }) => setMyRole(role));
    socket.on('vote:reveal', (payload) => setVoteReveal(payload));
    socket.on('policy:reveal', (payload) => setPolicyReveal(payload));
    socket.on('phase:change', () => {
      setVoteReveal(null);
      setPolicyReveal(null);
    });
    return () => {
      socket.off('room:state');
      socket.off('role:dm');
      socket.off('vote:reveal');
      socket.off('policy:reveal');
      socket.off('phase:change');
    };
  }, []);

  if (!room) return <Lobby onRoom={(r) => setRoom(r)} />;

  const isHost = socket.id === room.hostId;
  const startGame = () =>
    socket.emit('room:start', { code: room.code }, (res: any) => {
      if (res?.error) alert(res.error);
    });

  const currentPresidentId =
    room.order?.[(room.presidentIndex ?? 0) % (room.order?.length ?? 1)];
  const currentPresidentName =
    room.players.find((p) => p.id === currentPresidentId)?.name ?? '—';

  return (
    <div style={{ padding: 16 }}>
      <h1>Congress of Chaos</h1>

      <div className="panel">
        <div><b>Room Code:</b> {room.code}</div>
        <div style={{ marginTop: 6 }}>
          <b>President:</b> {currentPresidentName}
        </div>
        <div style={{ marginTop: 6 }}>
          <b>Tracker:</b> Good {room.tracker?.good ?? 0} — Bad {room.tracker?.bad ?? 0}
        </div>
        <div style={{ marginTop: 8 }}>
          <b>Players:</b>
          <ul>
            {room.players.map((p) => (
              <li key={p.id}>
                {p.name}
                {!p.connected ? ' (disconnected)' : ''}
                {room.nomination?.authorId === p.id ? ' — Author' : ''}
                {room.nomination?.sponsorId === p.id ? ' — Sponsor' : ''}
                {p.id === currentPresidentId ? ' — President' : ''}
              </li>
            ))}
          </ul>
        </div>

        {!room.started && isHost && (
          <button onClick={startGame} className="btn">
            Start Game
          </button>
        )}
        {!room.started && !isHost && (
          <div className="badge">Waiting for host to start…</div>
        )}
        {room.started && !room.winner && (
          <div className="badge">Phase: {room.phase}</div>
        )}
        {room.winner && (
          <div className="badge">GAME OVER — {room.winner} win</div>
        )}
      </div>

      {/* Phase-specific UIs */}
      {room.phase === 'NOMINATION' && <Nomination room={room} />}
      {room.phase === 'VOTE' && <Vote room={room} />}
      {room.phase === 'AUTHOR' && <Author room={room} />}
      {room.phase === 'SPONSOR' && <Sponsor room={room} />}
      {room.phase === 'PRESIDENT' && <President room={room} />}

      {/* Vote reveal */}
      {voteReveal && <VoteReveal reveal={voteReveal} />}

      {/* Policy reveal */}
      {policyReveal && <PolicyReveal data={policyReveal} />}

      <Role role={myRole} onClose={() => setMyRole('')} />
    </div>
  );
}
