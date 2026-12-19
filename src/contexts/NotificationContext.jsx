import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import { getNotifications, markNotificationRead } from '../services/api';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const socket = useSocket();
  const { user } = useAuth();
  const userId = user?._id;

  useEffect(() => {
    // Notifications need a signed-in user; visitors of the public site skip the call.
    if (!userId) {
      setNotifications([]);
      return undefined;
    }
    let cancelled = false;
    getNotifications()
      .then((data) => { if (!cancelled) setNotifications(Array.isArray(data) ? data : []); })
      .catch(() => console.warn('Could not fetch notifications'));
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (socket) {
      // Listen for real-time notifications
      socket.on('notification', (newNotification) => {
        setNotifications((prev) => [newNotification, ...prev]);
        // Play notification sound if needed
      });

      return () => {
        socket.off('notification');
      };
    }
  }, [socket]);

  const markRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notifications, markRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
