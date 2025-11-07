import { useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (groupId, enabled = true) => {
  const socket = useMemo(() => {
    if (!enabled) return null;
    return io(SOCKET_URL, {
      withCredentials: true,
    });
  }, [enabled]);

  useEffect(() => {
    if (!socket) return () => {};

    if (groupId) {
      socket.emit('group:join', groupId);
    }

    return () => {
      if (groupId) {
        socket.emit('group:leave', groupId);
      }
      socket.disconnect();
    };
  }, [groupId, socket]);

  return socket;
};
