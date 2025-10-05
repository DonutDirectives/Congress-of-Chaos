import { useState } from 'react';
import { socket } from '../api/socket';

export default function Lobby({ onRoom }: { onRoom: (r: any) => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const createRoom = () => {
    socket.emit('room:create', { name }, (res: any) => {
      if (res?.error) alert(res.error);
      else onRoom(res);
    });
  };

  const joinRoom = () => {
    socket.emit('room:join', { name, code: code.toUpperCase() }, (res: any) => {
      if (res?.error) alert(res.error);
      else onRoom(res);
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Lobby</h2>
      <input
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ marginRight: 8 }}
      />
      <button onClick={createRoom} disabled={!name}>Create Room</button>
      <br /><br />
      <input
        placeholder="Room Code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={{ marginRight: 8 }}
      />
      <button onClick={joinRoom} disabled={!name || !code}>Join Room</button>
    </div>
  );
}

