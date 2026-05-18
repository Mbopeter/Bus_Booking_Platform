'use client';

import React, { useState } from 'react';
import { Bell, Send, Plus, Users, Building2, Globe, Megaphone, CheckCircle, Clock, AlertTriangle, Info } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal } from '@/components/ui';
import { Notification } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const mockNotifications: (Notification & { target: string })[] = [
  { id: 1, title: '🎉 Platform Maintenance Notice', message: 'The platform will undergo scheduled maintenance on May 20, 2025 from 2:00 AM to 4:00 AM. All services will be temporarily unavailable during this period.', type: 'warning', target: 'All Users', is_read: false, created_at: '2025-05-18T10:00' },
  { id: 2, title: '✅ New Payment Method Available', message: 'Orange Money has been successfully integrated. Passengers can now pay with Orange Money for all bookings.', type: 'success', target: 'All Users', is_read: true, created_at: '2025-05-17T14:00' },
  { id: 3, title: '⚠️ Amour Mezam Company Suspended', message: 'The Amour Mezam transport company has been temporarily suspended pending account review. All active bookings have been honoured.', type: 'warning', target: 'Nso Boys, Vatican Express, Moghamo Express', is_read: true, created_at: '2025-05-15T09:30' },
  { id: 4, title: '📊 Monthly Report Ready', message: 'Your April 2025 performance report is now available in the Analytics section.', type: 'info', target: 'All Admins', is_read: false, created_at: '2025-05-01T08:00' },
];

const notifTypeConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'danger'; icon: React.ReactNode; bg: string }> = {
  success: { label: 'Success', variant: 'success', icon: <CheckCircle size={14} />, bg: 'bg-emerald-500/10 border-emerald-500/20' },
  warning: { label: 'Warning', variant: 'warning', icon: <AlertTriangle size={14} />, bg: 'bg-amber-500/10 border-amber-500/20' },
  info: { label: 'Info', variant: 'info', icon: <Info size={14} />, bg: 'bg-blue-500/10 border-blue-500/20' },
  alert: { label: 'Alert', variant: 'danger', icon: <AlertTriangle size={14} />, bg: 'bg-red-500/10 border-red-500/20' },
};

function SendNotificationModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ title: '', message: '', type: 'info', target: 'all' });
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.message) { toast.error('Please fill in title and message'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1800));
    toast.success('Notification sent successfully!');
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Notification" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={loading} onClick={handleSend} icon={<Send size={13} />}>Send Notification</Button></>}
    >
      <form className="space-y-4">
        <Select id="notif-target" label="Send To" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}
          options={[
            { value: 'all', label: '🌍 All Users (Platform-wide)' },
            { value: 'all_admins', label: '👥 All Company Admins' },
            { value: 'nso_boys', label: '🚌 Nso Boys passengers' },
            { value: 'vatican', label: '🚌 Vatican Express passengers' },
            { value: 'moghamo', label: '🚌 Moghamo Express passengers' },
            { value: 'general', label: '🚌 General Express passengers' },
            { value: 'amour', label: '🚌 Amour Mezam passengers' },
          ]}
        />
        <Select id="notif-type" label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
          options={[
            { value: 'info', label: 'ℹ️ Info' },
            { value: 'success', label: '✅ Success' },
            { value: 'warning', label: '⚠️ Warning' },
            { value: 'alert', label: '🚨 Alert' },
          ]}
        />
        <Input id="notif-title" label="Title *" placeholder="Notification title..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div>
          <label className="text-sm font-medium text-[var(--text-secondary)] block mb-1.5">Message *</label>
          <textarea
            className="w-full bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
            rows={4}
            placeholder="Write your notification message here..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
        </div>
        {/* Preview */}
        {form.title && (
          <div className={clsx('p-4 rounded-xl border', notifTypeConfig[form.type]?.bg)}>
            <p className="text-xs font-bold text-[var(--text-primary)] mb-1">{form.title}</p>
            <p className="text-xs text-[var(--text-muted)]">{form.message || 'Your message will appear here...'}</p>
          </div>
        )}
      </form>
    </Modal>
  );
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [sendModalOpen, setSendModalOpen] = useState(false);

  const markRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const statsData = [
    { label: 'Sent This Month', value: 14, icon: <Send size={16} />, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Platform-wide', value: 6, icon: <Globe size={16} />, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Company Specific', value: 8, icon: <Building2 size={16} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Unread', value: notifications.filter((n) => !n.is_read).length, icon: <Bell size={16} />, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Notifications</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Send and manage platform notifications</p>
        </div>
        <Button onClick={() => setSendModalOpen(true)} icon={<Send size={15} />}>Send Notification</Button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statsData.map((s) => (
          <div key={s.label} className={clsx('rounded-xl p-4 border', s.bg)}>
            <div className={clsx('flex items-center gap-2 mb-2', s.color)}>
              {s.icon}
              <span className="text-xs font-semibold">{s.label}</span>
            </div>
            <p className={clsx('text-2xl font-bold', s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {notifications.map((notif) => {
          const cfg = notifTypeConfig[notif.type];
          return (
            <Card key={notif.id} className={clsx('transition-all', !notif.is_read && 'border-l-4 border-l-indigo-500')}>
              <div className="flex items-start gap-4">
                <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border', cfg.bg,
                  notif.type === 'success' ? 'text-emerald-400' : notif.type === 'warning' ? 'text-amber-400' : notif.type === 'alert' ? 'text-red-400' : 'text-blue-400'
                )}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">{notif.title}</h3>
                      {!notif.is_read && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge label={cfg.label} variant={cfg.variant} />
                      {!notif.is_read && (
                        <button onClick={() => markRead(notif.id)} className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors">
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1 mb-2">{notif.message}</p>
                  <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1"><Users size={9} /> {notif.target}</span>
                    <span className="flex items-center gap-1"><Clock size={9} /> {new Date(notif.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <SendNotificationModal isOpen={sendModalOpen} onClose={() => setSendModalOpen(false)} />
    </div>
  );
}
