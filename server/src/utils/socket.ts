import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { config } from '../config';

let io: Server | null = null;

export const initSocket = (server: HttpServer) => {
    io = new Server(server, {
        cors: {
            origin: [config.frontend.url, 'http://localhost:5173'],
            credentials: true
        }
    });

    io.on('connection', (socket: Socket) => {
        // console.log(`Socket connected: ${socket.id}`);

        socket.on('join_user_room', (userId: string) => {
            if (userId) {
                socket.join(`user:${userId}`);
                // console.log(`Socket ${socket.id} joined room user:${userId}`);
            }
        });

        socket.on('disconnect', () => {
            // console.log(`Socket disconnected: ${socket.id}`);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};
