import { Server } from 'socket.io';

import { env } from '../config/env.js';

let ioInstance;

export const initSocket = (server) => {
  ioInstance = new Server(server, {
    cors: {
      origin: env.corsOrigin,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('group:join', (groupId) => {
      if (groupId) {
        socket.join(groupId);
      }
    });

    socket.on('group:leave', (groupId) => {
      if (groupId) {
        socket.leave(groupId);
      }
    });
  });

  return ioInstance;
};

export const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.IO has not been initialized yet');
  }

  return ioInstance;
};
