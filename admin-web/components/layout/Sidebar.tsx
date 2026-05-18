'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  LayoutDashboard, Building2, Bus, MapPin, Clock, Ticket,
  Users, DollarSign, BarChart3, Bell, ShieldCheck, Settings,
  Route, UserCog, ChevronLeft, ChevronRight, Car, CreditCard,
  BookOpen, LogOut, Globe, Zap
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/ui';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
  superAdminOnly?: boolean;
  semiAdminOnly?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const SUPER_ADMIN_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Platform Management',
    items: [
      { label: 'Companies', href: '/dashboard/companies', icon: Building2 },
      { label: 'All Admins', href: '/dashboard/admins', icon: UserCog },
      { label: 'All Users', href: '/dashboard/users', icon: Users },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'All Bookings', href: '/dashboard/bookings', icon: BookOpen },
      { label: 'All Tickets', href: '/dashboard/tickets', icon: Ticket },
      { label: 'Payments', href: '/dashboard/payments', icon: CreditCard },
    ],
  },
  {
    label: 'Analytics & Reports',
    items: [
      { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
      { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
      { label: 'Security Logs', href: '/dashboard/security', icon: ShieldCheck },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Platform Settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

const SEMI_ADMIN_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Fleet Management',
    items: [
      { label: 'Buses', href: '/dashboard/buses', icon: Bus },
      { label: 'Drivers', href: '/dashboard/drivers', icon: Car },
    ],
  },
  {
    label: 'Network',
    items: [
      { label: 'Routes', href: '/dashboard/routes', icon: Route },
      { label: 'Schedules', href: '/dashboard/schedules', icon: Clock },
      { label: 'Pricing', href: '/dashboard/pricing', icon: DollarSign },
    ],
  },
  {
    label: 'Bookings & Tickets',
    items: [
      { label: 'Bookings', href: '/dashboard/bookings', icon: BookOpen },
      { label: 'Tickets & QR', href: '/dashboard/tickets', icon: Ticket },
      { label: 'Passengers', href: '/dashboard/passengers', icon: Users },
    ],
  },
  {
    label: 'Company',
    items: [
      { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
      { label: 'Company Settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navGroups = user?.role === 'super_admin' ? SUPER_ADMIN_NAV : SEMI_ADMIN_NAV;

  return (
    <aside
      style={{
        width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        minWidth: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        transition: 'width 0.25s ease, min-width 0.25s ease',
      }}
      className="relative h-screen flex flex-col bg-[var(--bg-secondary)] border-r border-[var(--bg-border)] overflow-hidden z-30"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--bg-border)]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 animate-pulse-glow">
          <Globe size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-[var(--text-primary)] leading-none whitespace-nowrap">BusConnect</p>
            <p className="text-xs text-indigo-400 mt-0.5 whitespace-nowrap">
              {user?.role === 'super_admin' ? '⚡ Super Admin' : '🏢 Company Admin'}
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            {!collapsed && (
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mb-0.5 group relative',
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]',
                    collapsed && 'justify-center'
                  )}
                >
                  <Icon size={16} className="flex-shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {!collapsed && item.badge !== undefined && (
                    <span className="ml-auto bg-indigo-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                  {/* Tooltip for collapsed */}
                  {collapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg z-50">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-[var(--bg-border)] p-3">
        <div className={clsx('flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors', collapsed && 'justify-center')}>
          <Avatar name={user?.name || 'Admin'} size="sm" src={user?.avatar} />
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user?.name}</p>
              <p className="text-[10px] text-[var(--text-muted)] truncate">{user?.email}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              title="Logout"
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-colors"
            >
              <LogOut size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-16 -right-3.5 w-7 h-7 rounded-full bg-[var(--bg-card)] border border-[var(--bg-border)] flex items-center justify-center text-[var(--text-muted)] hover:text-indigo-400 hover:border-indigo-500/50 transition-all shadow-md z-40"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
