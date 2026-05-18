'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart2, TrendingUp, DollarSign, Users, Bus, Ticket,
  Calendar, Download, Filter
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { Card, StatCard } from '@/components/ui';

const monthlyData = [
  { month: 'Jan', revenue: 2850000, bookings: 412, passengers: 598 },
  { month: 'Feb', revenue: 3120000, bookings: 458, passengers: 672 },
  { month: 'Mar', revenue: 2980000, bookings: 441, passengers: 631 },
  { month: 'Apr', revenue: 3450000, bookings: 512, passengers: 758 },
  { month: 'May', revenue: 4200000, bookings: 634, passengers: 921 },
  { month: 'Jun', revenue: 3890000, bookings: 582, passengers: 849 },
  { month: 'Jul', revenue: 4780000, bookings: 712, passengers: 1034 },
  { month: 'Aug', revenue: 5120000, bookings: 789, passengers: 1142 },
  { month: 'Sep', revenue: 4650000, bookings: 698, passengers: 1012 },
  { month: 'Oct', revenue: 5380000, bookings: 821, passengers: 1189 },
  { month: 'Nov', revenue: 4920000, bookings: 756, passengers: 1098 },
  { month: 'Dec', revenue: 6100000, bookings: 934, passengers: 1356 },
];

const companyRevenue = [
  { company: 'Nso Boys', revenue: 12500000, bookings: 2341, color: '#6366f1' },
  { company: 'Vatican Express', revenue: 9800000, bookings: 1892, color: '#8b5cf6' },
  { company: 'Moghamo Express', revenue: 7650000, bookings: 1534, color: '#a78bfa' },
  { company: 'General Express', revenue: 11200000, bookings: 2108, color: '#f59e0b' },
  { company: 'Amour Mezam', revenue: 5100000, bookings: 987, color: '#10b981' },
];

const topRoutes = [
  { route: 'Bamenda → Douala', bookings: 1890, revenue: 10395000 },
  { route: 'Bafoussam → Yaoundé', bookings: 1234, revenue: 5923200 },
  { route: 'Bamenda → Bafoussam', bookings: 987, revenue: 2467500 },
  { route: 'Kumba → Douala', bookings: 876, revenue: 3328800 },
  { route: 'Buea → Douala', bookings: 654, revenue: 1177200 },
];

const paymentMethodData = [
  { name: 'MTN MoMo', value: 4891, color: '#f59e0b' },
  { name: 'Orange Money', value: 2341, color: '#f97316' },
  { name: 'Stripe', value: 1234, color: '#6366f1' },
  { name: 'PayPal', value: 396, color: '#0ea5e9' },
];

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl p-3 shadow-xl text-xs">
        <p className="font-semibold text-[var(--text-secondary)] mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name === 'revenue' ? `FCFA ${p.value.toLocaleString()}` : `${p.value.toLocaleString()} ${p.name}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('12m');
  useEffect(() => { setTimeout(() => setLoading(false), 900); }, []);

  const periodData = period === '6m' ? monthlyData.slice(-6) : period === '3m' ? monthlyData.slice(-3) : monthlyData;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Platform Analytics</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Comprehensive performance metrics across all companies</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg overflow-hidden">
            {['3m', '6m', '12m'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-2 text-xs font-semibold transition-all ${period === p ? 'bg-indigo-600 text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:border-indigo-500/40 transition-all">
            <Download size={13} /> Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { title: 'Total Revenue', value: 46250000, change: 18.4, icon: <DollarSign size={18} />, iconColor: 'bg-emerald-500/20 text-emerald-400', prefix: 'FCFA ' },
          { title: 'Total Bookings', value: 8862, change: 12.1, icon: <Ticket size={18} />, iconColor: 'bg-indigo-500/20 text-indigo-400' },
          { title: 'Passengers Served', value: 10403, change: 9.7, icon: <Users size={18} />, iconColor: 'bg-purple-500/20 text-purple-400' },
          { title: 'Seat Utilization', value: '78', change: 3.2, icon: <Bus size={18} />, iconColor: 'bg-amber-500/20 text-amber-400', suffix: '%' },
        ].map((card, i) => (
          <div key={card.title} style={{ animationDelay: `${i * 0.07}s` }}>
            <StatCard {...card} loading={loading} />
          </div>
        ))}
      </div>

      {/* Revenue & Bookings Trends */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding="md">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Revenue Trend</h3>
          {loading ? <div className="skeleton h-52 w-full rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={periodData}>
                <defs>
                  <linearGradient id="ag1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#ag1)" name="revenue" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card padding="md">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Bookings vs Passengers</h3>
          {loading ? <div className="skeleton h-52 w-full rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={periodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                <Line type="monotone" dataKey="bookings" stroke="#6366f1" strokeWidth={2} dot={false} name="bookings" />
                <Line type="monotone" dataKey="passengers" stroke="#10b981" strokeWidth={2} dot={false} name="passengers" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Company Performance & Payment Methods */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2" padding="md">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Revenue by Company</h3>
          {loading ? <div className="skeleton h-48 w-full rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={companyRevenue} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                <YAxis type="category" dataKey="company" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip contentStyle={{ background: '#1c2235', border: '1px solid #2a3352', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`FCFA ${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                  {companyRevenue.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card padding="md">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Payment Methods</h3>
          {loading ? <div className="skeleton h-48 w-full rounded-xl" /> : (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                    {paymentMethodData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {paymentMethodData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
                      <span className="text-xs text-[var(--text-muted)]">{d.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[var(--text-primary)]">{d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Top Routes */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-[var(--bg-border)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Top Performing Routes</h3>
        </div>
        <div className="divide-y divide-[var(--bg-border)]">
          {topRoutes.map((route, i) => {
            const maxBookings = topRoutes[0].bookings;
            const pct = (route.bookings / maxBookings) * 100;
            return (
              <div key={route.route} className="flex items-center gap-4 px-5 py-3.5 hover:bg-[var(--bg-card-hover)] transition-colors">
                <span className="text-xs font-bold text-indigo-400 w-5 text-right">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{route.route}</p>
                    <div className="flex gap-4 text-xs">
                      <span className="text-[var(--text-muted)]">{route.bookings.toLocaleString()} bookings</span>
                      <span className="font-bold text-emerald-400">FCFA {(route.revenue / 1000000).toFixed(2)}M</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-border)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
