'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  CalendarClock,
  ChevronRight,
  Home,
  LogIn,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Shield,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react';
import type { AuthUser } from '@/lib/useAuth';
import { BrandMark } from './BrandMark';

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  user: AuthUser | null;
  liveCount: number;
  onSignIn: () => void;
  onLogout: () => void;
  mobile?: boolean;
}

interface Item {
  href: string;
  label: string;
  icon: typeof Home;
  badge?: number;
}

export function Sidebar({ collapsed, onToggle, user, liveCount, onSignIn, onLogout, mobile = false }: Props) {
  const pathname = usePathname();
  const [search, setSearch] = useState('');

  useEffect(() => {
    const read = () => setSearch(window.location.search);
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [pathname]);

  const sections: { title: string; items: Item[] }[] = [
    {
      title: 'Match centre',
      items: [
        { href: '/', label: 'Home', icon: Home },
        { href: '/live', label: 'Live matches', icon: Radio, badge: liveCount },
        { href: '/upcoming', label: 'Upcoming', icon: CalendarClock },
        { href: '/results', label: 'Results', icon: BarChart3 },
      ],
    },
    {
      title: 'Community',
      items: [
        { href: '/match/demo?tab=predict', label: 'Predictions', icon: Trophy },
        { href: '/match/demo?tab=predict', label: 'Leaderboard', icon: BarChart3 },
        { href: '/match/demo?tab=chat', label: 'Fan zone', icon: MessagesSquare },
        { href: '/match/demo?tab=ask', label: 'Ask AI', icon: Sparkles },
      ],
    },
    {
      title: 'Account',
      items: [
        { href: '/profile', label: 'My profile', icon: UserRound },
        ...(user?.role === 'admin' ? [{ href: '/match/demo?admin=1', label: 'Admin panel', icon: Shield }] : []),
      ],
    },
  ];

  return (
    <aside
      className={`${mobile ? 'relative z-auto flex h-full w-full' : 'fixed inset-y-0 left-0 z-50 hidden lg:flex'} flex-col border-r border-white/[0.1] bg-gradient-to-b from-[#084a32] to-[#063722] text-[#f8f3e8] shadow-[8px_0_28px_rgba(4,32,22,0.12)] ${
        mobile ? '' : `transition-[width] duration-200 ${collapsed ? 'w-[72px]' : 'w-64'}`
      }`}
      aria-label="Main navigation"
    >
      <Link
        href="/"
        aria-label="Krikbuzz Live home"
        className={`flex h-14 items-center gap-2 border-b border-white/[0.1] px-4 ${collapsed ? 'justify-center px-0' : ''}`}
      >
        <BrandMark />
        {!collapsed && (
          <span className="min-w-0 leading-none">
            <span className="block truncate text-sm font-black tracking-tight text-white">
              KRIKBUZZ <span className="text-[#f26b4b]">LIVE</span>
            </span>
            <span className="mt-0.5 block truncate text-[10px] font-medium text-white/65">Broadcast match centre</span>
          </span>
        )}
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto scrollbar-thin px-2 py-4">
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">{section.title}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const href = item.href.split('?')[0];
                const target = `${pathname}${search}`;
                const active = item.href.includes('?')
                  ? target === item.href
                  : href === '/'
                    ? pathname === '/'
                    : pathname === href;
                return (
                  <li key={`${section.title}-${item.label}`}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-white/[0.12] text-white shadow-[inset_3px_0_0_#dbb765]'
                          : 'text-white/75 hover:bg-white/[0.07] hover:text-white'
                      } ${collapsed ? 'justify-center' : ''}`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#f0c36b]' : ''}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                      {!collapsed && item.badge ? (
                        <span className="ml-auto rounded-full bg-crimson/20 px-1.5 py-0.5 text-[10px] font-bold text-crimson tnum">
                          {item.badge}
                        </span>
                      ) : null}
                      {!collapsed && !item.badge && active ? (
                        <ChevronRight className="ml-auto h-3 w-3 text-[#f0c36b]/80" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.1] p-2">
        {user ? (
          <div className="flex items-center gap-2 rounded-lg p-1.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.12] text-xs font-black text-[#f0c36b]">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            {!collapsed && (
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-xs font-bold">{user.name}</span>
                <span className="block truncate text-[10px] text-white/60">{user.role === 'admin' ? 'Admin' : 'Fan account'}</span>
              </span>
            )}
            {!collapsed && (
              <button
                type="button"
                onClick={onLogout}
                className="rounded-md border border-white/20 px-1.5 py-1 text-[10px] font-semibold text-white/70 transition hover:text-white"
              >
                Sign out
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/[0.07] hover:text-white ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogIn className="h-4 w-4 text-[#f0c36b]" />
            {!collapsed && 'Guest viewer · Sign in'}
          </button>
        )}
        {!mobile && (
          <button
            type="button"
            onClick={onToggle}
            className={`mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-white/65 transition hover:bg-white/[0.07] hover:text-white ${
              collapsed ? 'justify-center' : ''
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && 'Collapse sidebar'}
          </button>
        )}
      </div>
    </aside>
  );
}
