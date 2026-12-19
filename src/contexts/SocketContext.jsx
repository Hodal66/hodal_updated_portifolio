import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Connect to the backend socket server
      const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'https://hodalmuhetobn.zebracode.app', {
        // The API runs on Vercel Functions, which accept WebSockets but can't keep
        // HTTP long-polling on one instance, so connect over WebSocket only.
        transports: ['websocket'],
        withCredentials: true,
      });

      newSocket.on('connect', () => {
        console.log('Connected to real-time server');
        // Join the user's specific room for notifications
        newSocket.emit('join', user._id);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
