/** Dashboard navigation, grouped. Shared by the sidebar and the top bar's quick-jump search. */
export const DASHBOARD_NAV = [
  {
    group: 'Workspace',
    items: [
      { key: 'overview', path: '/dashboard', icon: 'fluent:grid-24-regular', roles: ['user', 'admin'] },
      { key: 'projects', path: '/dashboard/projects', icon: 'fluent:briefcase-24-regular', roles: ['user', 'admin'] },
      { key: 'messages', path: '/dashboard/messages', icon: 'fluent:chat-24-regular', roles: ['user', 'admin'] },
      { key: 'meetings', path: '/dashboard/meetings', icon: 'fluent:video-24-regular', roles: ['user', 'admin'] },
      { key: 'files', path: '/dashboard/files', icon: 'fluent:folder-24-regular', roles: ['user', 'admin'] },
    ],
  },
  {
    group: 'Admin',
    items: [
      { key: 'users', path: '/dashboard/users', icon: 'fluent:people-24-regular', roles: ['admin'] },
      { key: 'analytics', path: '/dashboard/analytics', icon: 'fluent:chart-area-24-regular', roles: ['admin'] },
      { key: 'contactMessages', path: '/dashboard/contact-messages', icon: 'fluent:mail-24-regular', roles: ['admin'] },
    ],
  },
  {
    group: 'Account',
    items: [
      { key: 'notifications', path: '/dashboard/notifications', icon: 'fluent:alert-24-regular', roles: ['user', 'admin'] },
      { key: 'settings', path: '/dashboard/settings', icon: 'fluent:settings-24-regular', roles: ['user', 'admin'] },
    ],
  },
];

export const navForRole = (role) =>
  DASHBOARD_NAV.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role)) })).filter((g) => g.items.length);

/** The nav item that owns a path (longest matching prefix), for titles and breadcrumbs. */
export const navItemFor = (pathname) => {
  const all = DASHBOARD_NAV.flatMap((g) => g.items);
  return (
    all.find((i) => i.path === pathname) ||
    all.filter((i) => i.path !== '/dashboard' && pathname.startsWith(i.path)).sort((a, b) => b.path.length - a.path.length)[0] ||
    (pathname.startsWith('/dashboard/meeting/') ? all.find((i) => i.key === 'meetings') : null)
  );
};
