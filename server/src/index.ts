import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { DECK, BillCard, BillVal } from './bills';

// ---------- Express / Socket ----------
const app = express();
app.use(cors());
app.get('/', (_req, res) => res.send('Congress of Chaos server up!'));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

// ---------- Types ----------
type Role = 'Loyalist' | 'Saboteur';
type Phase = 'LOBBY'|'NOMINATION'|'VOTE'|'AUTHOR'|'SPONSOR'|'PRESIDENT'|'RESOLVE'|'GAMEOVER';
type VoteVal = 'YES'|'NO';
type AmendVal = 'AMEND'|'NOAMEND';

type Player = { id: string; name: string; connected: boolean; role?: Role };

type Enacted = {
  title: string;
  filedAs: BillVal;              // how President filed to tracker
  trueType: BillVal;             // Author’s selected polarity
  amended: boolean;              // whether sponsor amended
  authorName: string;
  sponsorName: string;
  presidentName: string;
  round: number;
};

type Room = {
  code: string;
  hostId: string;
  players: Player[];
  started: boolean;

  order: string[];
  presidentIndex: number;
  phase: Phase;

  nomination?: { authorId: string|null; sponsorId: string|null };
  votes?: Record<string, VoteVal>;

  draft?: {
    bill: BillVal|null;          // Author’s chosen polarity
    amendment: AmendVal|null;    // Sponsor’s choice
    billCard: BillCard|null;     // Actual card drawn for President to read
  };

  tracker: { good: number; bad: number };
  winner?: 'Good'|'Bad'|null;

  round: number;
  history: Enacted[];
};

// ---------- Helpers ----------
const rooms = new Map<string, Room>();
const code4 = () => Math.random().toString(36).slice(2,6).toUpperCase();

function drawBill(type: BillVal): BillCard {
  const pool = DECK.filter(b => b.type === type);
  return pool[Math.floor(Math.random() * pool.length)];
}
function currentPresident(room: Room) {
  return room.order[ room.presidentIndex % room.order.length ];
}
function connectedCount(room: Room) {
  return room.players.filter(p => p.connected).length;
}
function beginNomination(room: Room) {
  room.phase = 'NOMINATION';
  room.nomination = { authorId: null, sponsorId: null };
  room.votes = {};
  room.draft = { bill: null, amendment: null, billCard: null };
  io.to(room.code).emit('phase:change', 'NOMINATION');
}
function allConnectedVoted(room: Room) {
  const ids = room.players.filter(p=>p.connected).map(p=>p.id);
  return ids.every(id => room.votes && room.votes[id]);
}
function resolveVote(room: Room) {
  room.phase = 'RESOLVE';
  io.to(room.code).emit('phase:change', 'RESOLVE');

  const votes = room.votes || {};
  let yes = 0, no = 0;
  Object.values(votes).forEach(v => v === 'YES' ? yes++ : no++);
  const passed = yes > no;

  const reveal = room.players.map(p => ({ id: p.id, name: p.name, vote: votes[p.id] || null }));
  io.to(room.code).emit('vote:reveal', { passed, reveal, yes, no });

  if (passed) {
    room.phase = 'AUTHOR';
    io.to(room.code).emit('phase:change', 'AUTHOR');
    io.to(room.code).emit('room:state', room);
    return;
  }
  // rotate and retry
  room.presidentIndex = (room.presidentIndex + 1) % room.order.length;
  beginNomination(room);
  io.to(room.code).emit('room:state', room);
}

// ---------- Sockets ----------
io.on('connection', (socket) => {
  // CREATE
  socket.on('room:create', ({ name }: { name: string }, ack?: Function) => {
    const code = code4();
    const room: Room = {
      code,
      hostId: socket.id,
      players: [{ id: socket.id, name, connected: true }],
      started: false,
      order: [],
      presidentIndex: 0,
      phase: 'LOBBY',
      tracker: { good: 0, bad: 0 },
      winner: null,
      round: 1,
      history: [],
    };
    rooms.set(code, room);
    socket.join(code);
    ack?.(room);
    io.to(code).emit('room:state', room);
  });

  // JOIN
  socket.on('room:join', ({ name, code }: { name: string; code: string }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.started) return ack?.({ error: 'Game already started' });
    room.players.push({ id: socket.id, name, connected: true });
    socket.join(code);
    ack?.(room);
    io.to(code).emit('room:state', room);
  });

  // START
  socket.on('room:start', ({ code }: { code: string }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.hostId !== socket.id) return ack?.({ error: 'Not host' });
    if (room.players.length < 3) return ack?.({ error: 'Need at least 3 players' });

    room.started = true;

    // Roles: ~1 Saboteur per 3 players (min 1)
    const sabCount = Math.max(1, Math.floor(room.players.length / 3));
    const shuffled = [...room.players].sort(() => Math.random() - 0.5);
    shuffled.forEach((p, i) => (p.role = i < sabCount ? 'Saboteur' : 'Loyalist'));
    room.players.forEach((p) => io.to(p.id).emit('role:dm', { role: p.role }));

    room.order = room.players.map(p => p.id);
    room.presidentIndex = 0;
    room.tracker = { good: 0, bad: 0 };
    room.winner = null;
    room.round = 1;
    room.history = [];

    beginNomination(room);
    io.to(code).emit('room:state', room);
    ack?.({ ok: true });
  });

  // NOMINATE
  socket.on('room:nominate', ({ code, authorId, sponsorId }: { code: string; authorId: string; sponsorId: string }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.phase !== 'NOMINATION') return ack?.({ error: 'Wrong phase' });
    if (socket.id !== currentPresident(room)) return ack?.({ error: 'Not President' });

    const ids = new Set(room.players.map(p=>p.id));
    if (!ids.has(authorId) || !ids.has(sponsorId) || authorId === sponsorId) {
      return ack?.({ error: 'Pick two different valid players' });
    }

    room.nomination = { authorId, sponsorId };
    room.phase = 'VOTE';
    room.votes = {};
    io.to(code).emit('room:state', room);
    io.to(code).emit('phase:change', 'VOTE');
    io.to(code).emit('vote:progress', { received: 0, total: connectedCount(room) });
    ack?.({ ok: true });
  });

  // TABLE VOTE
  socket.on('room:vote', ({ code, vote }: { code: string; vote: VoteVal }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.phase !== 'VOTE') return ack?.({ error: 'Wrong phase' });
    if (!room.players.some(p => p.id === socket.id)) return ack?.({ error: 'Not in room' });

    room.votes = room.votes || {};
    if (room.votes[socket.id]) return ack?.({ error: 'ALREADY_VOTED' });

    room.votes[socket.id] = vote;
    io.to(code).emit('vote:progress', { received: Object.keys(room.votes).length, total: connectedCount(room) });

    if (allConnectedVoted(room)) resolveVote(room);
    ack?.({ ok: true });
  });

  // AUTHOR: choose polarity (good/bad)
  socket.on('bill:authorChoice', ({ code, card }: { code: string; card: BillVal }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.phase !== 'AUTHOR') return ack?.({ error: 'Wrong phase' });
    if (socket.id !== room.nomination?.authorId) return ack?.({ error: 'Not Author' });

    room.draft = room.draft || { bill: null, amendment: null, billCard: null };
    room.draft.bill = card;

    room.phase = 'SPONSOR';
    io.to(code).emit('phase:change', 'SPONSOR');
    io.to(code).emit('room:state', room);
    ack?.({ ok: true });
  });

  // SPONSOR: amend / no amend  → draw the card here so President sees it
  socket.on('bill:sponsorChoice', ({ code, amend }: { code: string; amend: AmendVal }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.phase !== 'SPONSOR') return ack?.({ error: 'Wrong phase' });
    if (socket.id !== room.nomination?.sponsorId) return ack?.({ error: 'Not Sponsor' });

    room.draft = room.draft || { bill: null, amendment: null, billCard: null };
    room.draft.amendment = amend;

    if (room.draft.bill) {
      room.draft.billCard = drawBill(room.draft.bill);
    } else {
      room.draft.billCard = null;
    }

    room.phase = 'PRESIDENT';
    io.to(code).emit('phase:change', 'PRESIDENT');
    io.to(code).emit('room:state', room);
    ack?.({ ok: true });
  });

  // PRESIDENT: sign and REVEAL policy to everyone
  socket.on('bill:presidentSign', ({ code, fileAs }: { code: string; fileAs: BillVal }, ack?: Function) => {
    const room = rooms.get(code);
    if (!room) return ack?.({ error: 'Room not found' });
    if (room.phase !== 'PRESIDENT') return ack?.({ error: 'Wrong phase' });
    if (socket.id !== currentPresident(room)) return ack?.({ error: 'Not President' });

    // 1) Update tracker by what President files
    if (fileAs === 'good') room.tracker.good += 1;
    else room.tracker.bad += 1;

    // 2) Build reveal payload for everyone
    const authorName = room.players.find(p => p.id === room.nomination?.authorId)?.name ?? '—';
    const sponsorName = room.players.find(p => p.id === room.nomination?.sponsorId)?.name ?? '—';
    const presidentName = room.players.find(p => p.id === currentPresident(room))?.name ?? '—';

    const trueType: BillVal = room.draft?.bill || 'good';
    const amended = room.draft?.amendment === 'AMEND';
    const card = room.draft?.billCard || null;

    // Rule you wanted: amendment FLIPS polarity
    const effectiveType: BillVal = amended ? (trueType === 'good' ? 'bad' : 'good') : trueType;

    io.to(room.code).emit('policy:reveal', {
      title: card?.title || (trueType === 'good' ? 'Good Policy' : 'Bad Policy'),
      description: card?.description || '',
      amendmentText: amended ? (card?.amendmentLine || null) : null,
      amended,
      trueType,
      effectiveType,
      filedAs: fileAs,
      authorName, sponsorName, presidentName
    });

    // 3) Log history
    room.history.push({
      title: card?.title || (trueType === 'good' ? 'Unnamed Good Bill' : 'Unnamed Bad Bill'),
      filedAs: fileAs,
      trueType,
      amended,
      authorName,
      sponsorName,
      presidentName,
      round: room.round,
    });

    // 4) Win @ 5 filed
    if (room.tracker.good >= 5) {
      room.phase = 'GAMEOVER';
      room.winner = 'Good';
      io.to(room.code).emit('phase:change', 'GAMEOVER');
      io.to(room.code).emit('room:state', room);
      return ack?.({ ok: true });
    }
    if (room.tracker.bad >= 5) {
      room.phase = 'GAMEOVER';
      room.winner = 'Bad';
      io.to(room.code).emit('phase:change', 'GAMEOVER');
      io.to(room.code).emit('room:state', room);
      return ack?.({ ok: true });
    }

    // 5) Next round
    room.draft = { bill: null, amendment: null, billCard: null };
    room.presidentIndex = (room.presidentIndex + 1) % room.order.length;
    room.round += 1;
    beginNomination(room);
    io.to(room.code).emit('room:state', room);
    ack?.({ ok: true });
  });

  // Disconnect
  socket.on('disconnect', () => {
    rooms.forEach(room => {
      const p = room.players.find(pl => pl.id === socket.id);
      if (p) {
        p.connected = false;
        io.to(room.code).emit('room:state', room);
      }
    });
  });
});

// ---------- Listen ----------
httpServer.listen(8787, () => console.log('Server listening on :8787'));
