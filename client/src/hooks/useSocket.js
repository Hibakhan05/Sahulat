import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useToast } from '../context/ToastContext.jsx';

export default function useSocket(token) {
  const toast = useToast();

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL;
    if (!token || !socketUrl) return undefined;

    const socket = io(socketUrl, { auth: { token } });
    socket.on('connect_error', () => {
      toast('Live updates are temporarily unavailable.', 'error');
    });
    socket.on('booking:new', (booking) => {
      window.dispatchEvent(new CustomEvent('sahulat:booking-new', { detail: booking }));
      toast(`New request ${booking.trackingNo} is available.`, 'info');
    });
    socket.on('booking:statusChanged', (booking) => {
      window.dispatchEvent(new CustomEvent('sahulat:booking-status', { detail: booking }));
      toast(`${booking.trackingNo} is now ${booking.status || booking.to}.`, 'info');
    });
    socket.on('notification:new', (notification) => {
      window.dispatchEvent(new CustomEvent('sahulat:notification', { detail: notification }));
    });

    return () => socket.disconnect();
  }, [token, toast]);
}
