import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useTheme } from '../../contexts/ThemeContext';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/api';

const ICONS = {
  newUser: { icon: 'fluent:person-add-24-regular', color: 'text-accent bg-accent/10' },
  broadcast: { icon: 'fluent:megaphone-24-regular', color: 'text-amber-500 bg-amber-500/10' },
  system: { icon: 'fluent:settings-24-regular', color: 'text-muted bg-surface' },
};

const DashboardNotifications = () => {
  const { isDark } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getNotifications()
      .then((data) => {
        setNotifications(data?.notifications || []);
        setUnreadCount(data?.unreadCount || 0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkOne = async (id) => {
    await markNotificationRead(id).catch(() => {});
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle"><span className="h-px w-5 bg-accent" />Dashboard</p>
          <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[2.125rem] mb-2">Notifications</h1>
          <p className="text-subtle dark:text-muted">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-xl font-semibold text-sm transition-all"
          >
            <Icon icon="fluent:checkmark-24-regular" width="18" />
            Mark all read
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">{error}</div>
      )}

      <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-line' : 'border-line'}`}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`p-4 border-b last:border-0 ${isDark ? 'border-line' : 'border-line'} animate-pulse`}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-raised flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 rounded w-1/3 bg-raised" />
                  <div className="h-3 rounded w-2/3 bg-surface" />
                </div>
              </div>
            </div>
          ))
        ) : notifications.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-20 ${isDark ? 'bg-surface' : 'bg-surface'}`}>
            <Icon icon="fluent:alert-off-24-regular" width="56" className="text-muted mb-4 opacity-40" />
            <p className={`text-sm font-semibold ${isDark ? 'text-muted' : 'text-subtle'}`}>No notifications yet</p>
          </div>
        ) : notifications.map((n) => {
          const iconConfig = ICONS[n.type] || ICONS.system;
          return (
            <div
              key={n._id}
              className={`flex items-start gap-4 p-4 border-b last:border-0 transition-colors cursor-pointer ${
                isDark ? 'border-line' : 'border-line'
              } ${!n.isRead
                ? isDark ? 'bg-accent/5 hover:bg-accent/10' : 'bg-accent/10 hover:bg-accent/10'
                : isDark ? 'bg-ink hover:bg-surface' : 'bg-surface hover:bg-raised/50'
              }`}
              onClick={() => !n.isRead && handleMarkOne(n._id)}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconConfig.color}`}>
                <Icon icon={iconConfig.icon} width="20" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-fg'}`}>{n.title}</p>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-accent flex-shrink-0" />}
                </div>
                <p className={`text-xs ${isDark ? 'text-muted' : 'text-subtle'} line-clamp-2`}>{n.message}</p>
                <p className={`text-[10px] mt-1 ${isDark ? 'text-muted' : 'text-muted'}`}>
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.isRead && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleMarkOne(n._id); }}
                  aria-label="Mark as read"
                  className="p-2 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors flex-shrink-0"
                >
                  <Icon icon="fluent:checkmark-24-regular" width="16" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardNotifications;
