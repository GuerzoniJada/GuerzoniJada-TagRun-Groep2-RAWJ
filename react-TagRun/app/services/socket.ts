// Socket.IO Service voor real-time communicatie met de backend
import { io, Socket } from 'socket.io-client';

// Backend URLs - dezelfde als in api.ts
const SOCKET_URLS = [
  'http://localhost:8000',
  'http://172.30.11.35:8000'
];

// Probeer eerst localhost, anders de externe URL
const SOCKET_URL = SOCKET_URLS[0];

/**
 * Socket.IO client instance
 * Deze verbindt met de Flask backend voor real-time updates
 */
export const socket: Socket = io(SOCKET_URL, {
  // Opties voor de socket connectie
  autoConnect: false, // We connecteren handmatig wanneer nodig
  reconnection: true, // Probeer automatisch opnieuw te connecteren
  reconnectionAttempts: 5, // Max 5 pogingen
  reconnectionDelay: 1000, // Wacht 1 seconde tussen pogingen
  timeout: 10000, // 10 seconden timeout
});

// Event listeners voor debugging en monitoring
socket.on('connect', () => {
  console.log('[Socket.IO] ✅ Verbonden met backend!', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('[Socket.IO] ❌ Verbinding verbroken:', reason);
});

socket.on('connect_error', (error) => {
  console.error('[Socket.IO] ⚠️ Connectie fout:', error.message);
  // Probeer de andere URL als localhost niet werkt
  if (socket.io.uri === SOCKET_URLS[0]) {
    console.log('[Socket.IO] Probeer externe URL:', SOCKET_URLS[1]);
    socket.io.uri = SOCKET_URLS[1];
  }
});

socket.on('reconnect', (attemptNumber) => {
  console.log('[Socket.IO] 🔄 Opnieuw verbonden na', attemptNumber, 'pogingen');
});

socket.on('reconnect_failed', () => {
  console.error('[Socket.IO] ❌ Reconnectie mislukt na alle pogingen');
});

// Hulpfunctie om de socket te connecteren
export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

// Hulpfunctie om de socket te disconnecteren
export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

export default socket;
