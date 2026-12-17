import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '@iconify/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { navForRole, navItemFor } from './nav';
import { EASE_IN_OUT, EASE_OUT } from '../../lib/motion';

const logo = 'https://res.cloudinary.com/dqd87p5cz/image/upload/v1774207737/HodalTechLogo_xrm8ah.png';

function NavList({ groups, collapsed, activePath, onNavigate, layoutKey }) {
  const { t } = useLanguage();
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-4">
      {groups.map((g) => (
        <div key={g.group} className="mt-6 first:mt-2">
          <p className={`mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle transition-opacity ${collapsed ? 'opacity-0' : 'opacity-100'}`}>
            {g.group}
          </p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = activePath === item.path;
              const label = t('nav.' + item.key);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150 ${
                      active ? 'text-fg' : 'text-muted hover:bg-raised/70 hover:text-fg'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`dash-nav-active-${layoutKey}`}
                        transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                        className="absolute inset-0 rounded-md border border-line-strong bg-raised"
                      >
                        <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-accent" />
                      </motion.span>
                    )}
                    <Icon
                      icon={item.icon}
                      width="18"
                      className={`relative shrink-0 transition-colors ${active ? 'text-accent' : 'text-subtle group-hover:text-fg'}`}
                    />
                    {!collapsed && <span className="relative truncate">{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand({ collapsed }) {
  return (
    <Link to="/" className="group flex min-w-0 items-center gap-3" aria-label="HodalTech, back to website">
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md border border-line-strong bg-raised transition-transform duration-300 group-hover:scale-105">
        <img src={logo} alt="" className="size-7 object-contain" />
      </span>
      {!collapsed && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-fg">HodalTech</span>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">Dashboard</span>
        </span>
      )}
    </Link>
  );
}

function Footer({ collapsed, user }) {
  const { t } = useLanguage();
  return (
    <div className="border-t border-line p-3">
      <Link
        to="/"
        title={collapsed ? t('nav.backToWebsite') : undefined}
        className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-raised/70 hover:text-fg ${collapsed ? 'justify-center' : ''}`}
      >
        <Icon icon="fluent:arrow-left-24-regular" width="18" className="shrink-0" />
        {!collapsed && <span className="truncate">{t('nav.backToWebsite')}</span>}
      </Link>
      {!collapsed && user && (
        <div className="mt-2 flex items-center gap-3 rounded-md border border-line bg-raised/50 p-2.5">
          <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-md bg-accent/15 text-xs font-semibold text-accent">
            {user.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : (user.name || 'U').slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-fg">{user.name || 'User'}</span>
            <span className="block truncate font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">{user.roles?.[0] || 'user'}</span>
          </span>
        </div>
      )}
    </div>
  );
}

const Sidebar = ({ userRole, user, mobileOpen, onClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const groups = navForRole(userRole);
  const activePath = navItemFor(location.pathname)?.path;

  return (
    <>
      {/* Desktop: sticky, collapsible */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.35, ease: EASE_IN_OUT }}
        className="sticky top-0 z-20 hidden h-screen shrink-0 flex-col border-r border-line bg-surface/70 backdrop-blur-xl lg:flex"
      >
        <div className={`flex h-16 items-center border-b border-line px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && <Brand />}
          <button
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="grid size-8 place-items-center rounded-md text-subtle transition-colors hover:bg-raised hover:text-fg"
          >
            <Icon icon={collapsed ? 'fluent:panel-left-expand-24-regular' : 'fluent:panel-left-contract-24-regular'} width="18" />
          </button>
        </div>
        <NavList groups={groups} collapsed={collapsed} activePath={activePath} layoutKey="desktop" />
        <Footer collapsed={collapsed} user={user} />
      </motion.aside>

      {/* Mobile: slide-in drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0, transition: { duration: 0.4, ease: EASE_OUT } }}
              exit={{ x: '-100%', transition: { duration: 0.25, ease: EASE_IN_OUT } }}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-surface lg:hidden"
              role="dialog"
              aria-label="Dashboard menu"
            >
              <div className="flex h-16 items-center justify-between border-b border-line px-4">
                <Brand />
                <button onClick={onClose} aria-label="Close menu" className="grid size-8 place-items-center rounded-md text-subtle hover:bg-raised hover:text-fg">
                  <Icon icon="fluent:dismiss-24-regular" width="18" />
                </button>
              </div>
              <NavList groups={groups} collapsed={false} activePath={activePath} onNavigate={onClose} layoutKey="mobile" />
              <Footer collapsed={false} user={user} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
