import React from 'react';
import { Outlet } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { SocketProvider } from '../contexts/SocketContext';
import { NotificationProvider } from '../contexts/NotificationContext';

/**
 * Sign-in, socket and notification state only matter on the auth screens and
 * the dashboard, so they live in this lazily loaded route instead of wrapping
 * the public site (which keeps socket.io and the API client out of its bundle).
 */
const PrivateRoot = () => (
  <AuthProvider>
    <SocketProvider>
      <NotificationProvider>
        <Outlet />
      </NotificationProvider>
    </SocketProvider>
  </AuthProvider>
);

export default PrivateRoot;
