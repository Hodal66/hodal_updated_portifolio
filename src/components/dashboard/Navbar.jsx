import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/api';
import { useKigaliTime } from '../../hooks/useKigaliTime';
import { popover } from '../../lib/motion';
import { DASHBOARD_NAV, navItemFor } from './nav';

const Navbar = ({ user, onOpenMenu }) => {
  const { isDark, toggleTheme } = useTheme();
  const { language, changeLanguage, languages, t } = useLanguage();
  const location = useLocation();
  const { time } = useKigaliTime();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Fetch notifications on mount
  useEffect(() => {
    getNotifications()
      .then((data) => {
        setNotifications(data?.notifications || []);
        setUnreadCount(data?.unreadCount || 0);
      })
      .catch(() => {}); // silent fail for UI
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (langRef.current && !langRef.current.contains(e.target)) setShowLangDropdown(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const langRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const currentLang = languages.find(l => l.code === language);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate('/login');
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleMarkOneRead = async (id) => {
    await markNotificationRead(id).catch(() => {});
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  // Quick jump: "/" focuses the search, which filters the dashboard pages.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const role = user?.roles?.[0] || 'user';
  const pages = DASHBOARD_NAV.flatMap((g) => g.items.filter((i) => i.roles.includes(role)).map((i) => ({ ...i, group: g.group, label: t('nav.' + i.key) })));
  const matches = pages.filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()));
  const go = (p) => {
    if (!p) return;
    navigate(p.path);
    setQuery('');
    setSearchOpen(false);
    searchInputRef.current?.blur();
  };
  const onSearchKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, matches.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(matches[cursor]); }
    else if (e.key === 'Escape') { setSearchOpen(false); e.currentTarget.blur(); }
  };

  const current = navItemFor(location.pathname);
  const iconBtn = 'grid size-9 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg';
  const menuPanel = 'absolute right-0 z-50 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_48px_-20px_rgb(0_0_0/0.45)]';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-ink/75 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
      <button onClick={onOpenMenu} aria-label="Open menu" className={`${iconBtn} lg:hidden`}>
        <Icon icon="fluent:navigation-24-regular" width="20" />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 font-mono text-[12px] text-subtle md:flex">
        <Link to="/dashboard" className="transition-colors hover:text-fg">dashboard</Link>
        {current && current.path !== '/dashboard' && (
          <>
            <span>/</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.key}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="truncate text-fg"
              >
                {t('nav.' + current.key).toLowerCase()}
              </motion.span>
            </AnimatePresence>
          </>
        )}
      </nav>

      {/* Quick jump */}
      <div ref={searchRef} className="relative ml-auto w-full max-w-xs md:ml-6">
        <Icon icon="fluent:search-24-regular" width="16" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setCursor(0); setSearchOpen(true); }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={onSearchKey}
          placeholder="Jump to…"
          aria-label="Jump to a dashboard page"
          className="h-9 w-full rounded-md border border-line bg-surface/70 pl-9 pr-9 text-sm text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent/60"
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-[10px] text-subtle">/</kbd>
        <AnimatePresence>
          {searchOpen && (
            <motion.ul variants={popover} initial="initial" animate="animate" exit="exit" className={`${menuPanel} left-0 right-0 max-h-72 overflow-y-auto p-1.5`} role="listbox">
              {matches.length === 0 ? (
                <li className="px-3 py-3 text-sm text-subtle">No matching page</li>
              ) : (
                matches.map((p, i) => (
                  <li key={p.path} role="option" aria-selected={i === cursor}>
                    <button
                      onMouseEnter={() => setCursor(i)}
                      onClick={() => go(p)}
                      className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${i === cursor ? 'bg-raised text-fg' : 'text-muted'}`}
                    >
                      <Icon icon={p.icon} width="16" className={i === cursor ? 'text-accent' : 'text-subtle'} />
                      <span className="flex-1 truncate">{p.label}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">{p.group}</span>
                    </button>
                  </li>
                ))
              )}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1">
        {/* Kigali time, as on the site */}
        <span className="mr-2 hidden items-center gap-2 rounded-md border border-line px-2.5 py-1.5 font-mono text-[11px] text-subtle xl:inline-flex" aria-label={`Kigali time ${time}`}>
          <span className="size-1.5 rounded-full bg-accent" />
          <span className="uppercase">Kigali</span>
          <span className="tabular-nums text-fg/85">{time}</span>
        </span>

        <button onClick={toggleTheme} aria-label="Toggle theme" className={iconBtn}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? 'sun' : 'moon'}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid place-items-center"
            >
              <Icon icon={isDark ? 'fluent:weather-sunny-24-regular' : 'fluent:weather-moon-24-regular'} width="18" />
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Language */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => { setShowLangDropdown(!showLangDropdown); setShowNotifications(false); setShowProfileMenu(false); }}
            aria-label="Change language"
            className={iconBtn}
          >
            <img src={currentLang?.flag} alt={currentLang?.name} className="h-auto w-5 rounded-sm" />
          </button>
          <AnimatePresence>
            {showLangDropdown && (
              <motion.div variants={popover} initial="initial" animate="animate" exit="exit" className={`${menuPanel} w-44 p-1.5`}>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { changeLanguage(lang.code); setShowLangDropdown(false); }}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      language === lang.code ? 'bg-raised text-fg' : 'text-muted hover:bg-raised/60 hover:text-fg'
                    }`}
                  >
                    <img src={lang.flag} alt="" className="h-auto w-5 rounded-sm" />
                    <span className="flex-1">{lang.name}</span>
                    {language === lang.code && <Icon icon="fluent:checkmark-16-regular" width="14" className="text-accent" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
            aria-label={`Notifications (${unreadCount} unread)`}
            className={`${iconBtn} relative`}
          >
            <Icon icon="fluent:alert-24-regular" width="18" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 grid min-w-[16px] place-items-center rounded-full bg-accent px-1 font-mono text-[9px] font-semibold leading-4 text-accent-ink">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>
            {showNotifications && (
              <motion.div variants={popover} initial="initial" animate="animate" exit="exit" className={`${menuPanel} w-80`}>
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <span className="text-sm font-semibold text-fg">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="font-mono text-[11px] uppercase tracking-[0.1em] text-accent hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-sm text-subtle">You're all caught up</p>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <button
                        key={n._id}
                        onClick={() => handleMarkOneRead(n._id)}
                        className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left transition-colors last:border-0 hover:bg-raised/60 ${!n.isRead ? 'bg-accent/[0.04]' : ''}`}
                      >
                        <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${n.isRead ? 'bg-transparent' : 'bg-accent'}`} />
                        <span className="min-w-0">
                          <span className="mb-0.5 block text-[13px] font-medium text-fg">{n.title}</span>
                          <span className="line-clamp-2 block text-xs text-muted">{n.message}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
                <Link to="/dashboard/notifications" onClick={() => setShowNotifications(false)} className="block border-t border-line px-4 py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-subtle transition-colors hover:text-fg">
                  View all
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative ml-1" ref={profileRef}>
          <button
            onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
            aria-label="User profile menu"
            className="flex items-center gap-2 rounded-md p-1 transition-colors hover:bg-raised"
          >
            <span className="grid size-8 place-items-center overflow-hidden rounded-md bg-accent/15 text-xs font-semibold text-accent">
              {user?.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : (user?.name || 'U').slice(0, 1).toUpperCase()}
            </span>
            <Icon icon="fluent:chevron-down-24-regular" width="14" className={`hidden text-subtle transition-transform duration-300 sm:block ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {showProfileMenu && (
              <motion.div variants={popover} initial="initial" animate="animate" exit="exit" className={`${menuPanel} w-56`}>
                <div className="border-b border-line p-3">
                  <p className="text-sm font-semibold text-fg">{user?.name}</p>
                  <p className="truncate text-xs text-muted">{user?.email}</p>
                  <p className="mt-2 inline-block rounded border border-line-strong px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">{user?.roles?.[0] || 'user'}</p>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={() => { setShowProfileMenu(false); navigate('/dashboard/settings'); }}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-raised hover:text-fg"
                  >
                    <Icon icon="fluent:settings-24-regular" width="16" />
                    {t('nav.settings')}
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-raised hover:text-fg"
                  >
                    <Icon icon="fluent:globe-24-regular" width="16" />
                    {t('nav.backToWebsite')}
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-rose-500 transition-colors hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <Icon icon="fluent:sign-out-24-regular" width="16" />
                    {loggingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
