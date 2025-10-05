import { io } from 'socket.io-client';

export const socket = io(
  import.meta.env.VITE_SERVER_URL || 'http://localhost:8787',
  {
    transports: ['websocket'], // prefer websocket in Codespaces
    autoConnect: true,
  }
);

socket.on('connect', () => console.log('[socket] connected', socket.id));
socket.on('disconnect', () => console.log('[socket] disconnected'));
