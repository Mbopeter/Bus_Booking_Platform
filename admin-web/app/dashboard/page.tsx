'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp, Users, DollarSign, Bus, Ticket, Route,
  Building2, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  Clock, CheckCircle, XCircle, AlertCircle, MapPin
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { StatCard, Card, Badge, DataTable, Avatar } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';
import Topbar from '@/components/layout/Topbar';

// ─── Mock Data ───────────────────────────────────────────────────
const revenueData = [
  { month: 'Jan', revenue: 2850000, bookings: 412 },
  { month: 'Feb', revenue: 3120000, bookings: 458 },
  { month: 'Mar', revenue: 2980000, bookings: 441 },
  { month: 'Apr', revenue: 3450000, bookings: 512 },
  { month: 'May', revenue: 4200000, bookings: 634 },
  { month: 'Jun', revenue: 3890000, bookings: 582 },
  { month: 'Jul', revenue: 4780000, bookings: 712 },
  { month: 'Aug', revenue: 5120000, bookings: 789 },
  { month: 'Sep', revenue: 4650000, bookings: 698 },
  { month: 'Oct', revenue: 5380000, bookings: 821 },
  { month: 'Nov', revenue: 4920000, bookings: 756 },
  { month: 'Dec', revenue: 6100000, bookings: 934 },
];

const companyData = [
  { company: 'Nso Boys', bookings: 2341, revenue: 12500000, color: '#6366f1', status: 'active' },
  { company: 'Vatican Express', bookings: 1892, revenue: 9800000, color: '#8b5cf6', status: 'active' },
  { company: 'Moghamo Express', bookings: 1534, revenue: 7650000, color: '#a78bfa', status: 'active' },
  { company: 'General Express', bookings: 2108, revenue: 11200000, color: '#f59e0b', status: 'active' },
  { company: 'Amour Mezam', bookings: 987, revenue: 5100000, color: '#10b981', status: 'suspended' },
];

const ticketStatusData = [
  { name: 'Valid', value: 6234, color: '#10b981' },
  { name: 'Used', value: 12891, color: '#6366f1' },
  { name: 'Cancelled', value: 823, color: '#ef4444' },
  { name: 'Expired', value: 412, color: '#f59e0b' },
];

const recentBookings = [
  { id: 'BK-20341', passenger: 'Emmanuel Fon', route: 'Bamenda → Douala', company: 'Nso Boys', amount: 5500, status: 'confirmed', time: '2 min ago' },
  { id: 'BK-20340', passenger: 'Marie Njoku', route: 'Bafoussam → Yaoundé', company: 'Vatican Express', amount: 4800, status: 'pending', time: '8 min ago' },
  { id: 'BK-20339', passenger: 'Alain Tchamba', route: 'Buea → Limbe', company: 'General Express', amount: 2500, status: 'confirmed', time: '15 min ago' },
  { id: 'BK-20338', passenger: 'Solange Mbi', route: 'Kumba → Douala', company: 'Moghamo Express', amount: 3800, status: 'cancelled', time: '22 min ago' },
  { id: 'BK-20337', passenger: 'Patrick Ngwa', route: 'Bamenda → Bafoussam', company: 'Amour Mezam', amount: 3200, status: 'confirmed', time: '31 min ago' },
];

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  confirmed: { label: 'Confirmed', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  completed: { label: 'Completed', variant: 'neutral' },
};

function formatCurrency(val: number) {
  return `FCFA ${val.toLocaleString()}`;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl p-3 shadow-xl text-xs">
        <p className="font-semibold text-[var(--text-secondary)] mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-[var(--text-primary)]">
            {p.name === 'revenue' ? formatCurrency(p.value) : `${p.value} bookings`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Super Admin Dashboard ────────────────────────────────────────
function SuperAdminDashboard() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 1200); }, []);

  const statCards = [
    { title: 'Total Revenue', value: 46250000, change: 18.4, icon: <DollarSign size={18} />, iconColor: 'bg-emerald-500/20 text-emerald-400', prefix: 'FCFA ' },
    { title: 'Total Bookings', value: 8862, change: 12.1, icon: <Ticket size={18} />, iconColor: 'bg-indigo-500/20 text-indigo-400' },
    { title: 'Active Passengers', value: 34218, change: 9.7, icon: <Users size={18} />, iconColor: 'bg-purple-500/20 text-purple-400' },
    { title: 'Active Companies', value: 5, change: 0, icon: <Building2 size={18} />, iconColor: 'bg-amber-500/20 text-amber-400' },
    { title: 'Total Buses', value: 127, change: 4.5, icon: <Bus size={18} />, iconColor: 'bg-blue-500/20 text-blue-400' },
    { title: 'Active Routes', value: 43, change: 6.2, icon: <Route size={18} />, iconColor: 'bg-rose-500/20 text-rose-400' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Platform Overview</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Real-time data across all transport companies</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Updates
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card, i) => (
          <div key={card.title} style={{ animationDelay: `${i * 0.05}s` }}>
            <StatCard {...card} loading={loading} />
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="xl:col-span-2" padding="md">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Revenue & Bookings</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">12-month trend across all companies</p>
            </div>
            <select className="text-xs bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg px-2 py-1.5 text-[var(--text-secondary)]">
              <option>Last 12 months</option>
              <option>Last 6 months</option>
              <option>Last 30 days</option>
            </select>
          </div>
          {loading ? (
            <div className="skeleton h-56 w-full rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revenueGrad)" name="revenue" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Ticket Status Pie */}
        <Card padding="md">
          <div className="mb-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Ticket Status</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Distribution by ticket state</p>
          </div>
          {loading ? (
            <div className="skeleton h-56 w-full rounded-xl" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={ticketStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {ticketStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [v.toLocaleString(), '']} contentStyle={{ background: '#1c2235', border: '1px solid #2a3352', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {ticketStatusData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-xs text-[var(--text-muted)]">{d.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Companies & Recent Bookings */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Companies Table */}
        <Card className="xl:col-span-2" padding="none">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bg-border)]">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Transport Companies</h3>
            <a href="/dashboard/companies" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">View all →</a>
          </div>
          <div className="divide-y divide-[var(--bg-border)]">
            {companyData.map((company) => (
              <div key={company.company} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-card-hover)] transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: company.color }}>
                    {company.company.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{company.company}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">{company.bookings.toLocaleString()} bookings</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[var(--text-primary)]">FCFA {(company.revenue / 1000000).toFixed(1)}M</p>
                  <Badge label={company.status} variant={company.status === 'active' ? 'success' : 'warning'} dot />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Bookings */}
        <Card className="xl:col-span-3" padding="none">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bg-border)]">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Bookings</h3>
            <a href="/dashboard/bookings" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">View all →</a>
          </div>
          <div className="divide-y divide-[var(--bg-border)]">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--bg-card-hover)] transition-colors">
                <Avatar name={booking.passenger} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{booking.passenger}</p>
                    <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded font-mono">{booking.id}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin size={9} className="text-[var(--text-muted)]" />
                    <p className="text-[10px] text-[var(--text-muted)] truncate">{booking.route}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-bold text-[var(--text-primary)]">FCFA {booking.amount.toLocaleString()}</p>
                  <Badge label={statusConfig[booking.status]?.label || booking.status} variant={statusConfig[booking.status]?.variant || 'neutral'} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Semi Admin Dashboard ─────────────────────────────────────────
function SemiAdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 1000); }, []);

  const companyName = user?.company?.name || 'Your Company';
  const statCards = [
    { title: "Today's Revenue", value: 485000, change: 22.1, icon: <DollarSign size={18} />, iconColor: 'bg-emerald-500/20 text-emerald-400', prefix: 'FCFA ' },
    { title: "Today's Bookings", value: 34, change: 15.3, icon: <Ticket size={18} />, iconColor: 'bg-indigo-500/20 text-indigo-400' },
    { title: 'Active Passengers', value: 289, change: 8.4, icon: <Users size={18} />, iconColor: 'bg-purple-500/20 text-purple-400' },
    { title: 'Active Buses', value: 12, change: 0, icon: <Bus size={18} />, iconColor: 'bg-amber-500/20 text-amber-400' },
  ];

  const todaySchedules = [
    { id: 'SC-1', route: 'Bamenda → Douala', bus: 'NSO-001', departure: '07:00', arrival: '13:30', seats: 42, booked: 38, status: 'departed' },
    { id: 'SC-2', route: 'Bamenda → Bafoussam', bus: 'NSO-003', departure: '09:30', arrival: '12:00', seats: 35, booked: 35, status: 'departed' },
    { id: 'SC-3', route: 'Bamenda → Douala', bus: 'NSO-002', departure: '14:00', arrival: '20:30', seats: 42, booked: 28, status: 'scheduled' },
    { id: 'SC-4', route: 'Bamenda → Kumba', bus: 'NSO-005', departure: '16:00', arrival: '22:00', seats: 38, booked: 14, status: 'scheduled' },
  ];

  const scheduleStatusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'danger' | 'neutral' }> = {
    departed: { label: 'Departed', variant: 'info' },
    scheduled: { label: 'Scheduled', variant: 'neutral' },
    arrived: { label: 'Arrived', variant: 'success' },
    cancelled: { label: 'Cancelled', variant: 'danger' },
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">{companyName} Dashboard</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Today — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={card.title} style={{ animationDelay: `${i * 0.07}s` }}>
            <StatCard {...card} loading={loading} />
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2" padding="md">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Monthly Revenue</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{companyName} performance</p>
            </div>
          </div>
          {loading ? (
            <div className="skeleton h-48 w-full rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={revenueData.slice(-6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                <Tooltip contentStyle={{ background: '#1c2235', border: '1px solid #2a3352', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`FCFA ${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Quick Stats */}
        <Card padding="md">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { label: 'Add new bus', href: '/dashboard/buses/add', color: 'from-indigo-500 to-purple-600', icon: <Bus size={14} /> },
              { label: 'Create schedule', href: '/dashboard/schedules/add', color: 'from-emerald-500 to-teal-600', icon: <Clock size={14} /> },
              { label: 'Validate QR ticket', href: '/dashboard/tickets/scan', color: 'from-amber-500 to-orange-600', icon: <Ticket size={14} /> },
              { label: 'Add new route', href: '/dashboard/routes/add', color: 'from-blue-500 to-indigo-600', icon: <MapPin size={14} /> },
            ].map((action) => (
              <a
                key={action.label}
                href={action.href}
                className={clsx('flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r text-white text-xs font-semibold hover:opacity-90 transition-opacity', action.color)}
              >
                <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">{action.icon}</div>
                {action.label}
                <ArrowUpRight size={13} className="ml-auto" />
              </a>
            ))}
          </div>
        </Card>
      </div>

      {/* Today's Schedules */}
      <Card padding="none">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bg-border)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Today&apos;s Schedules</h3>
          <a href="/dashboard/schedules" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Manage →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--bg-border)]">
                {['Route', 'Bus', 'Departure', 'Arrival', 'Occupancy', 'Status'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bg-border)]">
              {todaySchedules.map((sched) => {
                const occupancy = Math.round((sched.booked / sched.seats) * 100);
                return (
                  <tr key={sched.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                    <td className="px-5 py-3.5 text-xs font-medium text-[var(--text-primary)]">{sched.route}</td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-muted)] font-mono">{sched.bus}</td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-primary)]">{sched.departure}</td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-primary)]">{sched.arrival}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-[var(--bg-border)] rounded-full overflow-hidden" style={{ width: '60px' }}>
                          <div
                            className={clsx('h-full rounded-full transition-all', occupancy >= 90 ? 'bg-red-500' : occupancy >= 70 ? 'bg-amber-500' : 'bg-emerald-500')}
                            style={{ width: `${occupancy}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap">{sched.booked}/{sched.seats}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge label={scheduleStatusConfig[sched.status]?.label} variant={scheduleStatusConfig[sched.status]?.variant} dot />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Main Dashboard Page ──────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();

  return user?.role === 'super_admin' ? <SuperAdminDashboard /> : <SemiAdminDashboard />;
}
