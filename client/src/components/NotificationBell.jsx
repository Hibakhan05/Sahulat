import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, LoaderCircle } from 'lucide-react';
import api from '../api/client.js';
import { errorMessage } from '../api/errors.js';
import { useToast } from '../context/ToastContext.jsx';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const seenIds = useRef(new Set());
  const toast = useToast();

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('notifications');
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
      seenIds.current = new Set(data.data.notifications.map((item) => item._id));
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not load notifications.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const receive = (event) => {
      const notification = event.detail;
      if (seenIds.current.has(notification._id)) return;
      seenIds.current.add(notification._id);
      setNotifications((current) => [notification, ...current]);
      if (!notification.read) {
        setUnreadCount((count) => count + 1);
      }
    };
    window.addEventListener('sahulat:notification', receive);
    return () => window.removeEventListener('sahulat:notification', receive);
  }, []);

  async function markRead(id) {
    try {
      const { data } = await api.patch(`notifications/${id}/read`);
      setNotifications((current) =>
        current.map((item) => item._id === id ? data.data.notification : item)
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (requestError) {
      toast(errorMessage(requestError, 'Could not update notification.'), 'error');
    }
  }

  async function markAllRead() {
    try {
      await api.patch('notifications/read-all');
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch (requestError) {
      toast(errorMessage(requestError, 'Could not update notifications.'), 'error');
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((value) => !value)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface2 text-sageSoft hover:text-sage"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sage px-1 text-[10px] font-bold text-onAccent">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="font-semibold text-ivory">Notifications</p>
              <p className="text-xs text-muted">{unreadCount} unread</p>
            </div>
            <button onClick={markAllRead} className="inline-flex items-center gap-1 text-xs text-sage hover:text-ivory">
              <CheckCheck size={14} /> Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex justify-center py-8"><LoaderCircle className="animate-spin text-sage" size={18} /></div>
            ) : error ? (
              <button onClick={refresh} className="w-full px-4 py-6 text-left text-sm text-danger">{error} · Retry</button>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>
            ) : notifications.map((item) => (
              <div key={item._id} className={`border-b border-border/70 px-4 py-3 ${item.read ? '' : 'bg-sage/[.04]'}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-border' : 'bg-sage'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ivory">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted">{item.message}</p>
                    {!item.read && (
                      <button onClick={() => markRead(item._id)} className="mt-2 inline-flex items-center gap-1 text-xs text-sage">
                        <Check size={13} /> Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
