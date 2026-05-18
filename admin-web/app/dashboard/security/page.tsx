'use client';

import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, Search, Eye, Filter, Globe, User, Lock, LogIn, LogOut, Trash2, Edit } from 'lucide-react';
import { Card, Badge, DataTable, Avatar } from '@/components/ui';
import clsx from 'clsx';

interface AuditLogRecord {
  id: number;
  user_name: string;
  user_role: string;
  action: string;
  entity_type: string;
  entity_id?: number;
  ip_address: string;
  company?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

const mockLogs: AuditLogRecord[] = [
  { id: 1, user_name: 'Super Admin', user_role: 'super_admin', action: 'LOGIN', entity_type: 'Auth', ip_address: '192.168.1.1', severity: 'low', created_at: '2025-05-18T14:32:11' },
  { id: 2, user_name: 'Nso Boys Admin', user_role: 'semi_admin', action: 'TICKET_VALIDATED', entity_type: 'Ticket', entity_id: 20341, ip_address: '10.0.0.45', company: 'Nso Boys', severity: 'low', created_at: '2025-05-18T13:58:22' },
  { id: 3, user_name: 'Super Admin', user_role: 'super_admin', action: 'COMPANY_SUSPENDED', entity_type: 'Company', entity_id: 5, ip_address: '192.168.1.1', severity: 'high', created_at: '2025-05-18T12:14:55' },
  { id: 4, user_name: 'Vatican Express Admin', user_role: 'semi_admin', action: 'FAILED_LOGIN_ATTEMPT', entity_type: 'Auth', ip_address: '172.16.0.22', company: 'Vatican Express', severity: 'medium', created_at: '2025-05-18T11:45:30' },
  { id: 5, user_name: 'Super Admin', user_role: 'super_admin', action: 'ADMIN_CREATED', entity_type: 'Admin', ip_address: '192.168.1.1', severity: 'medium', created_at: '2025-05-18T10:02:18' },
  { id: 6, user_name: 'General Express Admin', user_role: 'semi_admin', action: 'BUS_DELETED', entity_type: 'Bus', entity_id: 34, ip_address: '10.20.30.40', company: 'General Express', severity: 'medium', created_at: '2025-05-17T16:35:44' },
  { id: 7, user_name: 'Unknown', user_role: 'unknown', action: 'UNAUTHORIZED_ACCESS_ATTEMPT', entity_type: 'API', ip_address: '45.23.168.99', severity: 'critical', created_at: '2025-05-17T15:12:08' },
  { id: 8, user_name: 'Moghamo Admin', user_role: 'semi_admin', action: 'BOOKING_CANCELLED', entity_type: 'Booking', entity_id: 20335, ip_address: '192.168.2.55', company: 'Moghamo Express', severity: 'low', created_at: '2025-05-17T14:28:33' },
];

const severityConfig: Record<string, { label: string; variant: 'success' | 'info' | 'warning' | 'danger' | 'neutral' }> = {
  low: { label: 'Low', variant: 'success' },
  medium: { label: 'Medium', variant: 'warning' },
  high: { label: 'High', variant: 'danger' },
  critical: { label: 'Critical', variant: 'danger' },
};

const actionIcons: Record<string, React.ReactNode> = {
  LOGIN: <LogIn size={12} className="text-emerald-400" />,
  LOGOUT: <LogOut size={12} className="text-slate-400" />,
  TICKET_VALIDATED: <ShieldCheck size={12} className="text-blue-400" />,
  COMPANY_SUSPENDED: <AlertTriangle size={12} className="text-red-400" />,
  FAILED_LOGIN_ATTEMPT: <Lock size={12} className="text-amber-400" />,
  ADMIN_CREATED: <User size={12} className="text-indigo-400" />,
  BUS_DELETED: <Trash2 size={12} className="text-red-400" />,
  UNAUTHORIZED_ACCESS_ATTEMPT: <AlertTriangle size={12} className="text-red-500" />,
  BOOKING_CANCELLED: <Edit size={12} className="text-amber-400" />,
};

export default function SecurityPage() {
  const [logs] = useState(mockLogs);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  const filtered = logs.filter((l) => {
    const matchSearch = l.user_name.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.ip_address.includes(search);
    const matchSeverity = severityFilter === 'all' || l.severity === severityFilter;
    return matchSearch && matchSeverity;
  });

  const criticalCount = logs.filter((l) => l.severity === 'critical').length;
  const highCount = logs.filter((l) => l.severity === 'high').length;

  const columns = [
    {
      key: 'created_at',
      label: 'Time',
      render: (row: AuditLogRecord) => (
        <span className="text-[10px] text-[var(--text-muted)] font-mono whitespace-nowrap">
          {new Date(row.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      ),
    },
    {
      key: 'user_name',
      label: 'User',
      render: (row: AuditLogRecord) => (
        <div className="flex items-center gap-2">
          <Avatar name={row.user_name} size="sm" />
          <div>
            <p className="text-xs font-semibold">{row.user_name}</p>
            <p className="text-[10px] text-[var(--text-muted)] capitalize">{row.user_role.replace('_', ' ')}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row: AuditLogRecord) => (
        <div className="flex items-center gap-2">
          {actionIcons[row.action] || <ShieldCheck size={12} className="text-[var(--text-muted)]" />}
          <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">{row.action}</span>
        </div>
      ),
    },
    { key: 'entity_type', label: 'Entity', render: (row: AuditLogRecord) => <span className="text-xs text-[var(--text-muted)]">{row.entity_type}{row.entity_id ? ` #${row.entity_id}` : ''}</span> },
    {
      key: 'company',
      label: 'Company',
      render: (row: AuditLogRecord) => (
        <span className="text-xs text-[var(--text-muted)]">{row.company || '—'}</span>
      ),
    },
    {
      key: 'ip_address',
      label: 'IP Address',
      render: (row: AuditLogRecord) => (
        <span className="text-[10px] font-mono text-[var(--text-muted)]">{row.ip_address}</span>
      ),
    },
    {
      key: 'severity',
      label: 'Severity',
      render: (row: AuditLogRecord) => (
        <Badge label={severityConfig[row.severity].label} variant={severityConfig[row.severity].variant} dot />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Security & Audit Logs</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Monitor all admin actions and security events</p>
        </div>
      </div>

      {/* Alert Banner */}
      {criticalCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl animate-fadeInUp">
          <AlertTriangle size={18} className="text-red-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-400">{criticalCount} Critical Security Event{criticalCount > 1 ? 's' : ''} Detected</p>
            <p className="text-xs text-red-400/70">Unauthorized access attempts have been detected. Review the logs below immediately.</p>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: logs.length, color: 'text-[var(--text-primary)]', bg: 'bg-[var(--bg-secondary)]' },
          { label: 'Critical', value: criticalCount, color: 'text-red-400', bg: 'bg-red-500/10 border border-red-500/20' },
          { label: 'High Severity', value: highCount, color: 'text-amber-400', bg: 'bg-amber-500/10 border border-amber-500/20' },
          { label: 'Failed Logins', value: logs.filter((l) => l.action.includes('FAILED')).length, color: 'text-orange-400', bg: 'bg-orange-500/10 border border-orange-500/20' },
        ].map((s) => (
          <div key={s.label} className={clsx('rounded-xl p-4', s.bg)}>
            <p className="text-xs text-[var(--text-muted)] mb-1">{s.label}</p>
            <p className={clsx('text-2xl font-bold', s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Logs Table */}
      <Card padding="none">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--bg-border)]">
          <div className="relative flex-1 max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'critical', 'high', 'medium', 'low'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSeverityFilter(s)}
                className={clsx(
                  'px-2.5 py-1.5 rounded-lg text-[10px] font-semibold capitalize transition-all',
                  severityFilter === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[var(--bg-secondary)] border border-[var(--bg-border)] text-[var(--text-muted)] hover:border-indigo-500/40'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <DataTable
          data={filtered as unknown as Record<string, unknown>[]}
          columns={columns as Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>}
          emptyMessage="No security events match your criteria."
        />
      </Card>
    </div>
  );
}
