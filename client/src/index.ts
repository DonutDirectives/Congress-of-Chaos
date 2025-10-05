import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());
app.get('/', (_, res) => res.send('Server running'));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

type Player = { id: string; name: string; connected: boolean };
type Room = { code: string; hostId: string; players: Player[]; started?: boolean; presidentId?: string; phase?: string; votes?: Record<string, boolean> };

const rooms: Record<string, Room> = {};

io.on('connection', (socket) => {
  console.log('client connected', socket.id);

  socket.on('room:create', (name: string, cb) => {
    const code = Math.random().toString(36).slice(2,6).toUpperCase();
    const room: Room = { code, hostId: socket.id, players: [{ id: socket.id, name, connected: true }] };
    rooms[code] = room;
    socket.join(code);
    cb(room);
    io.to(code).emit('room:state', room);
  });

  socket.on('room:join', ({ code, name }, cb) => {
    const room = rooms[code];
    if (!room) return cb({ error: 'Room not found' });
    room.players.push({ id: socket.id, name, connected: true });
    socket.join(code);
    cb(room);
    io.to(code).emit('room:state', room);
  });

  socket.on('room:start', ({ code }, cb) => {
    const room = rooms[code];
    if (!room) return cb({ error: 'Room not found' });
    room.started = true;
    room.presidentId = room.hostId;
    room.phase = 'nominating';
    io.to(code).emit('room:state', room);
  });

  socket.on('nominate', ({ code, authorId, sponsorId }) => {
    const room = rooms[code];
    if (!room) return;
    room.phase = 'voting';
    room.votes = {};
    io.to(code).emit('vote:start', { authorId, sponsorId });
  });

  socket.on('vote', ({ code, vote }) => {
    const room = rooms[code];
    if (!room) return;
    room.votes![socket.id] = vote;
    io.to(code).emit('vote:update', room.votes);
  });

  socket.on('disconnect', () => {
    Object.values(rooms).forEach(room=>{
      const p = room.players.find(pl=>pl.id===socket.id);
      if (p) p.connected=false;
      io.to(room.code).emit('room:state', room);
    });
  });
});

httpServer.listen(8787, ()=>console.log('Server listening on :8787'));
