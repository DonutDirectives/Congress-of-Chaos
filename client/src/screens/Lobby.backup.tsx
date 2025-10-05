import { useState } from 'react';
import { socket } from '../api/socket';

type Player = { id: string; name: string; connected: boolean };
type Room = { code: string; hostId: string; players: Player[] };

export default function Lobby({ onRoom }: { onRoom: (room: Room) => void }) {
  const [name, setName] = useState('Player');
  const [code, setCode] = useState('');

  const createRoom = () => {
    socket.emit('room:create', { name }, (res: { code: string; room: Room }) => {
      if (res?.room) onRoom(res.room);
    });
  };

  const joinRoom = () => {
    socket.emit('room:join', { code: code.trim().toUpperCase(), name }, (res: { room?: Room; error?: string }) => {
      if (res?.error) { alert(res.error); return; }
      if (res?.room) onRoom(res.room);
    });
  };

  return (
    <div style={{ padding: 16 }}>
      <h1>Congress of Chaos</h1>

      <div style={{ marginTop: 12 }}>
        <label>
          <div style={{ marginBottom: 4 }}>Your name</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: 10, borderRadius: 8, border: '1px solid #2b3b61', background: '#0e1629', color: '#e6ecff', width: 240 }}
          />
        </label>
      </div>

      <div style={{ marginTop: 16 }}>
        <button onClick={createRoom} style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #2b3b61', background: '#1a2340', color: '#e6ecff' }}>
          Create Room
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <label>
          <div style={{ marginBottom: 4 }}>Join code</div>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ABCD"
            style={{ padding: 10, borderRadius: 8, border: '1px solid #2b3b61', background: '#0e1629', color: '#e6ecff', width: 120, marginRight: 8 }}
          />
        </label>
        <button onClick={joinRoom} style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #2b3b61', background: '#1a2340', color: '#e6ecff' }}>
          Join Room
        </button>
      </div>
    </div>
  );
}
