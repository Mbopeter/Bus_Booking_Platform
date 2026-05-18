'use client';

import React, { useState } from 'react';
import { Users, Search, Plus, Edit2, Trash2, Shield, Building2, Phone, Mail } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal, DataTable, Avatar, EmptyState } from '@/components/ui';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface AdminRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'super_admin' | 'semi_admin';
  company_id?: number;
  company_name?: string;
  is_active: boolean;
  last_login?: string;
  created_at: string;
}

const mockAdmins: AdminRecord[] = [
  { id: 1, name: 'Jean-Paul Mvogo', email: 'superadmin@busconnect.cm', phone: '+237677000001', role: 'super_admin', is_active: true, last_login: '2025-05-18T14:32', created_at: '2023-01-01' },
  { id: 2, name: 'Emmanuel Fon', email: 'admin@nsoboys.cm', phone: '+237677001122', role: 'semi_admin', company_id: 1, company_name: 'Nso Boys', is_active: true, last_login: '2025-05-18T10:15', created_at: '2023-01-15' },
  { id: 3, name: 'Roseline Tah', email: 'admin@vaticanexpress.cm', phone: '+237699334455', role: 'semi_admin', company_id: 2, company_name: 'Vatican Express', is_active: true, last_login: '2025-05-17T16:00', created_at: '2023-03-20' },
  { id: 4, name: 'Alain Forba', email: 'admin@moghamoexpress.cm', phone: '+237655112233', role: 'semi_admin', company_id: 3, company_name: 'Moghamo Express', is_active: true, last_login: '2025-05-16T09:20', created_at: '2023-06-10' },
  { id: 5, name: 'Claudia Bih', email: 'admin@generalexpress.cm', phone: '+237688990011', role: 'semi_admin', company_id: 4, company_name: 'General Express', is_active: false, last_login: '2025-05-10T12:00', created_at: '2022-11-05' },
  { id: 6, name: 'Patrick Ndeh', email: 'admin@amourmezam.cm', phone: '+237666778899', role: 'semi_admin', company_id: 5, company_name: 'Amour Mezam', is_active: false, created_at: '2024-02-14' },
];

function AddAdminModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company_id: '', password: '' });
  const [loading, setLoading] = useState(false);

  const companies = [
    { value: '', label: 'Select company...' },
    { value: '1', label: 'Nso Boys' },
    { value: '2', label: 'Vatican Express' },
    { value: '3', label: 'Moghamo Express' },
    { value: '4', label: 'General Express' },
    { value: '5', label: 'Amour Mezam' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success(`Admin "${form.name}" created successfully!`);
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Company Admin" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={loading} onClick={handleSubmit}>Create Admin</Button></>}
    >
      <form className="space-y-4">
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <p className="text-xs text-amber-400 flex items-center gap-2">
            <Shield size={12} /> New admin will be assigned as <strong>Semi Admin</strong> and can only access their assigned company.
          </p>
        </div>
        <Input id="admin-name" label="Full Name *" placeholder="e.g., Emmanuel Fon" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Input id="admin-email" label="Email *" type="email" placeholder="admin@company.cm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input id="admin-phone" label="Phone" placeholder="+237 6XX XXX XXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <Select id="admin-company" label="Assign Company *" value={form.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })} options={companies} />
        <Input id="admin-password" label="Temporary Password *" type="password" placeholder="Min. 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <p className="text-xs text-[var(--text-muted)]">Admin will be required to change their password on first login.</p>
      </form>
    </Modal>
  );
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState(mockAdmins);
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const filtered = admins.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase()) ||
    (a.company_name?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  const toggleAdmin = (id: number) => {
    setAdmins((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      toast.success(`Admin ${a.is_active ? 'deactivated' : 'activated'}`);
      return { ...a, is_active: !a.is_active };
    }));
  };

  const deleteAdmin = (id: number, name: string) => {
    if (confirm(`Remove admin "${name}"?`)) {
      setAdmins((prev) => prev.filter((a) => a.id !== id));
      toast.success(`Admin "${name}" removed`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Admin Management</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{admins.filter((a) => a.is_active).length} active · {admins.length} total admins</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Admin</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Super Admins', value: admins.filter((a) => a.role === 'super_admin').length, color: 'text-amber-400', bg: 'bg-amber-500/10 border border-amber-500/20' },
          { label: 'Company Admins', value: admins.filter((a) => a.role === 'semi_admin').length, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border border-indigo-500/20' },
          { label: 'Inactive', value: admins.filter((a) => !a.is_active).length, color: 'text-red-400', bg: 'bg-red-500/10 border border-red-500/20' },
        ].map((s) => (
          <div key={s.label} className={clsx('rounded-xl p-4', s.bg)}>
            <p className="text-xs text-[var(--text-muted)] mb-1">{s.label}</p>
            <p className={clsx('text-2xl font-bold', s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input type="search" placeholder="Search admins..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all" />
      </div>

      {/* Admin Cards */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Users size={28} />} title="No admins found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((admin) => (
            <Card key={admin.id} hover className="group">
              <div className="flex items-start gap-3 mb-4">
                <Avatar name={admin.name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">{admin.name}</h3>
                    {admin.role === 'super_admin' && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                        <Shield size={9} /> SUPER
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                    <Mail size={10} /> {admin.email}
                  </p>
                  {admin.phone && (
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                      <Phone size={10} /> {admin.phone}
                    </p>
                  )}
                </div>
                <Badge label={admin.is_active ? 'Active' : 'Inactive'} variant={admin.is_active ? 'success' : 'danger'} dot />
              </div>

              {admin.company_name && (
                <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-[var(--bg-secondary)] rounded-lg">
                  <Building2 size={12} className="text-indigo-400" />
                  <span className="text-xs font-semibold text-indigo-400">{admin.company_name}</span>
                  <span className="text-[10px] text-[var(--text-muted)] ml-auto">Company Admin</span>
                </div>
              )}

              <p className="text-[10px] text-[var(--text-muted)] mb-3">
                {admin.last_login
                  ? `Last login: ${new Date(admin.last_login).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                  : 'Never logged in'}
              </p>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--bg-border)] opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => toggleAdmin(admin.id)}
                  className={clsx('text-xs px-2.5 py-1 rounded-lg border transition-colors', admin.is_active
                    ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                    : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10')}>
                  {admin.is_active ? 'Deactivate' : 'Activate'}
                </button>
                {admin.role !== 'super_admin' && (
                  <button onClick={() => deleteAdmin(admin.id, admin.name)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-all">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <AddAdminModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
