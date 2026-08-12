import { io } from 'socket.io-client';

// Use same URL strategy as API
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
    autoConnect: false, // Wait until auth
    withCredentials: true,
});
