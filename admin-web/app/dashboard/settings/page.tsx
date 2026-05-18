'use client';

import React, { useState } from 'react';
import { Settings, Globe, CreditCard, Shield, Bell, Save, Key, Database, Palette } from 'lucide-react';
import { Card, Button, Input, Select, Toggle } from '@/components/ui';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

function GeneralSettings() {
  const [form, setForm] = useState({
    platform_name: 'BusConnect',
    support_email: 'support@busconnect.cm',
    support_phone: '+237677000000',
    default_currency: 'XAF',
    default_language: 'en',
    booking_timeout_minutes: '15',
    max_seats_per_booking: '6',
  });
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    toast.success('General settings saved!');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Globe size={15} className="text-indigo-400" /> Platform Information
        </h3>
        <div className="space-y-4">
          <Input id="platform-name" label="Platform Name" value={form.platform_name} onChange={(e) => setForm({ ...form, platform_name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input id="support-email" label="Support Email" type="email" value={form.support_email} onChange={(e) => setForm({ ...form, support_email: e.target.value })} />
            <Input id="support-phone" label="Support Phone" value={form.support_phone} onChange={(e) => setForm({ ...form, support_phone: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select id="currency" label="Default Currency" value={form.default_currency} onChange={(e) => setForm({ ...form, default_currency: e.target.value })}
              options={[{ value: 'XAF', label: 'FCFA (XAF)' }, { value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }]} />
            <Select id="language" label="Default Language" value={form.default_language} onChange={(e) => setForm({ ...form, default_language: e.target.value })}
              options={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }]} />
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Settings size={15} className="text-indigo-400" /> Booking Configuration
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Input id="booking-timeout" label="Seat Reservation Timeout (minutes)" type="number" value={form.booking_timeout_minutes} onChange={(e) => setForm({ ...form, booking_timeout_minutes: e.target.value })} />
          <Input id="max-seats" label="Max Seats per Booking" type="number" value={form.max_seats_per_booking} onChange={(e) => setForm({ ...form, max_seats_per_booking: e.target.value })} />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button loading={loading} onClick={save} icon={<Save size={14} />}>Save Changes</Button>
      </div>
    </div>
  );
}

function PaymentSettings() {
  const [settings, setSettings] = useState({
    stripe_enabled: true,
    stripe_key: 'sk_test_••••••••••••••••••••••',
    paypal_enabled: true,
    paypal_client_id: 'AaBbCcDdEeFfGgHh••••••',
    mtn_momo_enabled: true,
    mtn_api_key: '••••••••••••••••••••••',
    orange_money_enabled: true,
    orange_api_key: '••••••••••••••••••••••',
    platform_fee_percent: '5',
    refund_window_hours: '24',
  });
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    toast.success('Payment settings saved!');
    setLoading(false);
  };

  const gateways = [
    { key: 'stripe', label: 'Stripe', desc: 'Credit/Debit Cards', icon: '💳', enabledKey: 'stripe_enabled', apiKey: 'stripe_key', apiLabel: 'Secret Key' },
    { key: 'paypal', label: 'PayPal', desc: 'PayPal Payments', icon: '🅿️', enabledKey: 'paypal_enabled', apiKey: 'paypal_client_id', apiLabel: 'Client ID' },
    { key: 'mtn_momo', label: 'MTN Mobile Money', desc: 'MTN MoMo (Cameroon)', icon: '📱', enabledKey: 'mtn_momo_enabled', apiKey: 'mtn_api_key', apiLabel: 'API Key' },
    { key: 'orange_money', label: 'Orange Money', desc: 'Orange Money (Cameroon)', icon: '🟠', enabledKey: 'orange_money_enabled', apiKey: 'orange_api_key', apiLabel: 'API Key' },
  ];

  return (
    <div className="space-y-5">
      {gateways.map((gw) => (
        <Card key={gw.key} padding="md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{gw.icon}</span>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{gw.label}</h3>
                <p className="text-xs text-[var(--text-muted)]">{gw.desc}</p>
              </div>
            </div>
            <Toggle
              checked={settings[gw.enabledKey as keyof typeof settings] as boolean}
              onChange={(v) => setSettings((s) => ({ ...s, [gw.enabledKey]: v }))}
            />
          </div>
          {settings[gw.enabledKey as keyof typeof settings] && (
            <Input
              id={`${gw.key}-key`}
              label={gw.apiLabel}
              type="password"
              value={settings[gw.apiKey as keyof typeof settings] as string}
              onChange={(e) => setSettings((s) => ({ ...s, [gw.apiKey]: e.target.value }))}
              icon={<Key size={13} />}
            />
          )}
        </Card>
      ))}

      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Fee Configuration</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input id="platform-fee" label="Platform Fee (%)" type="number" value={settings.platform_fee_percent} onChange={(e) => setSettings((s) => ({ ...s, platform_fee_percent: e.target.value }))} />
          <Input id="refund-window" label="Refund Window (hours)" type="number" value={settings.refund_window_hours} onChange={(e) => setSettings((s) => ({ ...s, refund_window_hours: e.target.value }))} />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button loading={loading} onClick={save} icon={<Save size={14} />}>Save Payment Settings</Button>
      </div>
    </div>
  );
}

function SecuritySettings() {
  const [settings, setSettings] = useState({
    require_email_verification: true,
    enable_2fa: false,
    jwt_expiry_hours: '24',
    max_login_attempts: '5',
    lockout_duration_minutes: '30',
    require_strong_password: true,
    log_all_actions: true,
    ip_whitelist_enabled: false,
  });
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    toast.success('Security settings saved!');
    setLoading(false);
  };

  return (
    <div className="space-y-5">
      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Shield size={15} className="text-indigo-400" /> Authentication Settings
        </h3>
        <div className="space-y-4">
          <Toggle checked={settings.require_email_verification} onChange={(v) => setSettings((s) => ({ ...s, require_email_verification: v }))} label="Require Email Verification on Registration" />
          <Toggle checked={settings.enable_2fa} onChange={(v) => setSettings((s) => ({ ...s, enable_2fa: v }))} label="Enable Two-Factor Authentication (2FA)" />
          <Toggle checked={settings.require_strong_password} onChange={(v) => setSettings((s) => ({ ...s, require_strong_password: v }))} label="Require Strong Passwords (min 8 chars, uppercase, number)" />
        </div>
      </Card>

      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Key size={15} className="text-indigo-400" /> Session & Token Configuration
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Input id="jwt-expiry" label="JWT Token Expiry (hours)" type="number" value={settings.jwt_expiry_hours} onChange={(e) => setSettings((s) => ({ ...s, jwt_expiry_hours: e.target.value }))} />
          <Input id="max-login" label="Max Failed Login Attempts" type="number" value={settings.max_login_attempts} onChange={(e) => setSettings((s) => ({ ...s, max_login_attempts: e.target.value }))} />
          <Input id="lockout" label="Account Lockout Duration (minutes)" type="number" value={settings.lockout_duration_minutes} onChange={(e) => setSettings((s) => ({ ...s, lockout_duration_minutes: e.target.value }))} />
        </div>
      </Card>

      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Database size={15} className="text-indigo-400" /> Logging & Monitoring
        </h3>
        <div className="space-y-4">
          <Toggle checked={settings.log_all_actions} onChange={(v) => setSettings((s) => ({ ...s, log_all_actions: v }))} label="Log All Admin Actions to Audit Trail" />
          <Toggle checked={settings.ip_whitelist_enabled} onChange={(v) => setSettings((s) => ({ ...s, ip_whitelist_enabled: v }))} label="Enable IP Whitelist for Admin Access" />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button loading={loading} onClick={save} icon={<Save size={14} />}>Save Security Settings</Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');

  const tabContent: Record<string, React.ReactNode> = {
    general: <GeneralSettings />,
    payments: <PaymentSettings />,
    security: <SecuritySettings />,
    notifications: (
      <Card padding="md">
        <p className="text-sm text-[var(--text-muted)]">Notification configuration coming soon.</p>
      </Card>
    ),
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Platform Settings</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Configure platform behavior, payment gateways, and security</p>
      </div>

      <div className="flex gap-1 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all',
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            )}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      <div className="animate-fadeIn">{tabContent[activeTab]}</div>
    </div>
  );
}
