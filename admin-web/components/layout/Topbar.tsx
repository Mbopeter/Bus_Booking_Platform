'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Sun, Moon, Wifi, WifiOff, Menu } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';
import { Avatar, Badge } from '@/components/ui';

interface TopbarProps {
  title?: string;
  subtitle?: string;
}

export default function Topbar({ title, subtitle }: TopbarProps) {
  const { user } = useAuth();
  const { isConnected } = useSocket();
  const [isDark, setIsDark] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);

  const mockNotifications = [
    { id: 1, title: 'New booking received', message: 'Nso Boys: 3 new bookings on Bamenda → Douala', time: '2m ago', type: 'success', unread: true },
    { id: 2, title: 'Ticket validated', message: 'QR ticket #TK-2934 scanned successfully', time: '15m ago', type: 'info', unread: true },
    { id: 3, title: 'Trip cancelled', message: 'Vatican Express: Trip BDA-DLA-3201 cancelled', time: '1h ago', type: 'warning', unread: false },
    { id: 4, title: 'Payment received', message: 'FCFA 45,000 via MTN Mobile Money', time: '2h ago', type: 'success', unread: false },
  ];

  const unreadCount = mockNotifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('light-mode');
  };

  const notifColors: Record<string, string> = {
    success: 'text-emerald-400',
    info: 'text-blue-400',
    warning: 'text-amber-400',
    danger: 'text-red-400',
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-[var(--bg-secondary)] border-b border-[var(--bg-border)] flex-shrink-0">
      {/* Left: Title */}
      <div className="flex flex-col justify-center">
        {title && <h1 className="text-sm font-bold text-[var(--text-primary)] leading-none">{title}</h1>}
        {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 w-52 transition-all"
          />
        </div>

        {/* Live indicator */}
        <div
          className={clsx(
            'hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border',
            isConnected
              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
              : 'text-red-400 border-red-500/30 bg-red-500/10'
          )}
        >
          {isConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
          <span>{isConnected ? 'Live' : 'Offline'}</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          id="theme-toggle"
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            id="notifications-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors relative"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 w-80 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl shadow-2xl z-50 animate-fadeInUp overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--bg-border)]">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Notifications</span>
                {unreadCount > 0 && <Badge label={`${unreadCount} new`} variant="primary" />}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--bg-border)]">
                {mockNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={clsx(
                      'px-4 py-3 hover:bg-[var(--bg-card-hover)] cursor-pointer transition-colors',
                      n.unread && 'border-l-2 border-indigo-500'
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={clsx('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', notifColors[n.type]?.replace('text-', 'bg-'))} />
                      <div className="flex-1 min-w-0">
                        <p className={clsx('text-xs font-semibold', notifColors[n.type])}>{n.title}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-[var(--text-muted)] mt-1">{n.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-[var(--bg-border)]">
                <button className="text-xs text-indigo-400 hover:text-indigo-300 font-medium w-full text-center">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <Avatar name={user?.name || 'Admin'} src={user?.avatar} size="sm" />
      </div>
    </header>
  );
}
