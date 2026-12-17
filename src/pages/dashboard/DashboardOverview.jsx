import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { PageHeader, Panel, PanelHeader, StatCard, Stagger, EmptyState, buttonClass } from '../../components/dashboard/ui';
import { fadeRise } from '../../lib/motion';
import { useTheme } from '../../contexts/ThemeContext';
import { getDashboardStats, getActivityLogs, getMyMeetings } from '../../services/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';

// Placeholder weekly data for chart — replace with real analytics endpoint when available
const weeklyData = [
  { name: 'Mon', users: 0, value: 0 },
  { name: 'Tue', users: 0, value: 0 },
  { name: 'Wed', users: 0, value: 0 },
  { name: 'Thu', users: 0, value: 0 },
  { name: 'Fri', users: 0, value: 0 },
  { name: 'Sat', users: 0, value: 0 },
  { name: 'Sun', users: 0, value: 0 },
];

// The API has returned both bare arrays and { items } wrappers; accept either.
const asList = (data, key) => (Array.isArray(data) ? data : Array.isArray(data?.[key]) ? data[key] : []);

const DashboardOverview = () => {
  const { user } = useOutletContext();
  const { isDark } = useTheme();
  const isAdmin = user?.roles?.includes('admin');

  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const meetingsPromise = getMyMeetings().catch(() => []);
        if (isAdmin) {
          const [statsData, activityData, meetingsData] = await Promise.all([
            getDashboardStats(),
            getActivityLogs(5),
            meetingsPromise,
          ]);
          setStats(statsData);
          setActivities(asList(activityData, 'logs'));
          setUpcomingMeetings(asList(meetingsData, 'meetings').filter(m => ['scheduled', 'active'].includes(m.status)).slice(0, 3));
        } else {
          const meetingsData = await meetingsPromise;
          setUpcomingMeetings(asList(meetingsData, 'meetings').filter(m => ['scheduled', 'active'].includes(m.status)).slice(0, 3));
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const statCards = isAdmin ? [
    { title: 'Total Users', value: stats?.totalUsers ?? '—', icon: 'fluent:people-24-regular' },
    { title: 'New Today', value: stats?.newUsersToday ?? '—', icon: 'fluent:person-add-24-regular' },
    { title: 'Total Projects', value: stats?.totalProjects ?? '—', icon: 'fluent:briefcase-24-regular' },
    { title: 'Unread Alerts', value: stats?.totalNotifications ?? '—', icon: 'fluent:alert-24-regular' },
  ] : [
    { title: 'Your Projects', value: '—', icon: 'fluent:briefcase-24-regular' },
    { title: 'Messages', value: '—', icon: 'fluent:chat-24-regular' },
    { title: 'Files', value: '—', icon: 'fluent:folder-24-regular' },
    { title: 'Notifications', value: stats?.totalNotifications ?? '—', icon: 'fluent:alert-24-regular' },
  ];

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const axis = { fill: isDark ? '#6b7177' : '#70767c', fontSize: 11, fontFamily: 'Geist Mono, monospace' };
  const accent = isDark ? '#2dd4bf' : '#0d9488';

  return (
    <Stagger className="space-y-8" gap={0.07}>
      <PageHeader
        eyebrow={isAdmin ? 'Admin · Overview' : 'Overview'}
        title={<>{greeting}, <span className="font-serif font-normal italic tracking-normal text-accent-strong">{firstName}</span></>}
        description={isAdmin ? "Here's what's happening across the platform." : "Here's an overview of your activity."}
        actions={
          <>
            <Link to="/dashboard/projects" className={buttonClass.secondary}>
              <Icon icon="fluent:briefcase-24-regular" width="16" /> Projects
            </Link>
            <Link to="/dashboard/meetings" className={buttonClass.primary}>
              <Icon icon="fluent:video-add-24-regular" width="16" /> New meeting
            </Link>
          </>
        }
      />

      {error && (
        <motion.div variants={fadeRise} className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-500">
          <Icon icon="fluent:warning-24-filled" width="18" />
          {error}
        </motion.div>
      )}

      <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" gap={0.06}>
        {statCards.map((card, i) => (
          <StatCard key={card.title} {...card} index={i} loading={loading} />
        ))}
      </Stagger>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel>
          <PanelHeader title="User growth" meta="Last 7 days" />
          <div className="h-[260px] px-2 pb-4 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ left: -16, right: 12 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={isDark ? '#1f2328' : '#e2e2dd'} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axis} />
                <YAxis axisLine={false} tickLine={false} tick={axis} allowDecimals={false} />
                <Tooltip
                  cursor={{ stroke: accent, strokeOpacity: 0.3 }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0e1012' : '#ffffff',
                    border: `1px solid ${isDark ? '#2b3036' : '#d0d0ca'}`,
                    borderRadius: 8,
                    color: isDark ? '#ededee' : '#0c0e0f',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="users" stroke={accent} fill="url(#colorUsers)" strokeWidth={2} animationDuration={1200} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Recent activity" meta={activities.length ? `${activities.length} events` : undefined} />
          <div className="p-3">
            {loading ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 rounded-md" />)}
              </div>
            ) : activities.length === 0 ? (
              <EmptyState icon="fluent:timeline-24-regular" title="No recent activity" hint="Sign-ins, edits and uploads will show up here." />
            ) : (
              <Stagger as="ol" className="relative space-y-1 before:absolute before:bottom-4 before:left-[22px] before:top-4 before:w-px before:bg-line" gap={0.05}>
                {activities.map((log) => (
                  <motion.li key={log._id} variants={fadeRise} className="relative flex items-start gap-3 rounded-md p-2 transition-colors hover:bg-raised/60">
                    <span className="relative z-10 mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-accent">
                      <Icon icon="fluent:person-24-regular" width="14" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-fg">
                        {log.user?.name || 'Unknown'} <span className="text-muted">· {log.action}</span>
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">{log.module}</span>
                    </span>
                  </motion.li>
                ))}
              </Stagger>
            )}
          </div>
        </Panel>
      </div>

      <Panel>
        <PanelHeader
          title="Upcoming meetings"
          action={<Link to="/dashboard/meetings" className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent hover:underline">View all</Link>}
        />
        {upcomingMeetings.length === 0 ? (
          <EmptyState icon="fluent:calendar-24-regular" title="Nothing scheduled" hint="Meetings you schedule or are invited to appear here." />
        ) : (
          <ul className="divide-y divide-line">
            {upcomingMeetings.map((meeting) => (
              <li key={meeting._id} className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-raised/40">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid w-12 shrink-0 place-items-center rounded-md border border-line-strong bg-raised py-1.5 text-center leading-none">
                    <span className="font-mono text-[10px] uppercase text-subtle">
                      {new Date(meeting.startTime).toLocaleDateString(undefined, { month: 'short' })}
                    </span>
                    <span className="mt-1 text-lg font-semibold text-fg">{new Date(meeting.startTime).getDate()}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">{meeting.title}</p>
                    <p className="font-mono text-[11px] text-subtle">
                      {new Date(meeting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {meeting.status === 'active' && <span className="ml-2 text-accent">● live</span>}
                    </p>
                  </div>
                </div>
                <Link to={`/dashboard/meeting/${meeting.meetingId}`} className={buttonClass.primary}>
                  Join
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </Stagger>
  );
};

export default DashboardOverview;
