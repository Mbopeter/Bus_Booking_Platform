'use client';

import React, { useState } from 'react';
import { Building2, Plus, Search, MoreHorizontal, Eye, Edit2, Trash2, Ban, CheckCircle, TrendingUp, Bus, Route, DollarSign } from 'lucide-react';
import { Card, Badge, Button, Input, Modal, EmptyState, Avatar } from '@/components/ui';
import { Company, CompanyStatus } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';

// Mock data
const mockCompanies: Company[] = [
  { id: 1, name: 'Nso Boys', slug: 'nso-boys', email: 'admin@nsoboys.cm', phone: '+237677001122', address: 'Kumbo, Northwest Region', status: 'active', total_buses: 28, total_routes: 12, total_bookings: 2341, total_revenue: 12500000, created_at: '2023-01-15', updated_at: '2025-05-01' },
  { id: 2, name: 'Vatican Express', slug: 'vatican-express', email: 'admin@vaticanexpress.cm', phone: '+237699334455', address: 'Bafoussam, West Region', status: 'active', total_buses: 22, total_routes: 10, total_bookings: 1892, total_revenue: 9800000, created_at: '2023-03-20', updated_at: '2025-04-28' },
  { id: 3, name: 'Moghamo Express', slug: 'moghamo-express', email: 'admin@moghamoexpress.cm', phone: '+237655112233', address: 'Batibo, Northwest Region', status: 'active', total_buses: 18, total_routes: 8, total_bookings: 1534, total_revenue: 7650000, created_at: '2023-06-10', updated_at: '2025-05-10' },
  { id: 4, name: 'General Express', slug: 'general-express', email: 'admin@generalexpress.cm', phone: '+237688990011', address: 'Douala, Littoral Region', status: 'active', total_buses: 35, total_routes: 15, total_bookings: 2108, total_revenue: 11200000, created_at: '2022-11-05', updated_at: '2025-05-15' },
  { id: 5, name: 'Amour Mezam', slug: 'amour-mezam', email: 'admin@amourmezam.cm', phone: '+237666778899', address: 'Bamenda, Northwest Region', status: 'suspended', total_buses: 14, total_routes: 6, total_bookings: 987, total_revenue: 5100000, created_at: '2024-02-14', updated_at: '2025-03-01' },
];

const statusConfig: Record<CompanyStatus, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  active: { label: 'Active', variant: 'success' },
  suspended: { label: 'Suspended', variant: 'warning' },
  inactive: { label: 'Inactive', variant: 'danger' },
};

function AddCompanyModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success(`Company "${form.name}" created successfully!`);
    setLoading(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Transport Company"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={handleSubmit}>Create Company</Button>
        </>
      }
    >
      <form className="space-y-4">
        <Input id="company-name" label="Company Name *" placeholder="e.g., Nso Boys" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Input id="company-email" label="Email *" type="email" placeholder="admin@company.cm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input id="company-phone" label="Phone *" placeholder="+237 6XX XXX XXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <Input id="company-address" label="Address" placeholder="City, Region" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <div>
          <label className="text-sm font-medium text-[var(--text-secondary)] block mb-1.5">Description</label>
          <textarea
            className="w-full bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
            rows={3}
            placeholder="Brief company description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
      </form>
    </Modal>
  );
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState(mockCompanies);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const filtered = companies.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const toggleStatus = (id: number) => {
    setCompanies((prev) => prev.map((c) => {
      if (c.id !== id) return c;
      const newStatus: CompanyStatus = c.status === 'active' ? 'suspended' : 'active';
      toast.success(`Company ${newStatus === 'active' ? 'activated' : 'suspended'} successfully`);
      return { ...c, status: newStatus };
    }));
    setOpenMenuId(null);
  };

  const deleteCompany = (id: number, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast.success(`Company "${name}" deleted`);
    }
    setOpenMenuId(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Transport Companies</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{companies.length} companies registered on the platform</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Company</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'suspended', 'inactive'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={clsx(
                'px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all',
                statusFilter === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[var(--bg-card)] border border-[var(--bg-border)] text-[var(--text-secondary)] hover:border-indigo-500/40'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 size={28} />}
          title="No companies found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((company) => (
            <Card key={company.id} hover className="relative animate-fadeInUp group">
              {/* Actions menu */}
              <div className="absolute top-4 right-4">
                <div className="relative">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === company.id ? null : company.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[var(--bg-border)] text-[var(--text-muted)] transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreHorizontal size={14} />
                  </button>
                  {openMenuId === company.id && (
                    <div className="absolute right-0 top-8 w-44 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl shadow-xl z-20 overflow-hidden animate-fadeInUp">
                      <button className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]">
                        <Eye size={12} /> View Details
                      </button>
                      <button className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]">
                        <Edit2 size={12} /> Edit Company
                      </button>
                      <button
                        onClick={() => toggleStatus(company.id)}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs text-amber-400 hover:bg-amber-500/10"
                      >
                        {company.status === 'active' ? <Ban size={12} /> : <CheckCircle size={12} />}
                        {company.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      <div className="border-t border-[var(--bg-border)]" />
                      <button
                        onClick={() => deleteCompany(company.id, company.name)}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 size={12} /> Delete Company
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Company Header */}
              <div className="flex items-start gap-3 mb-4 pr-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {company.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">{company.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">{company.email}</p>
                  <p className="text-xs text-[var(--text-muted)]">{company.phone}</p>
                </div>
              </div>

              <Badge label={statusConfig[company.status].label} variant={statusConfig[company.status].variant} dot className="mb-4" />

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: 'Buses', value: company.total_buses, icon: <Bus size={12} />, color: 'text-indigo-400' },
                  { label: 'Routes', value: company.total_routes, icon: <Route size={12} />, color: 'text-purple-400' },
                  { label: 'Bookings', value: company.total_bookings.toLocaleString(), icon: <TrendingUp size={12} />, color: 'text-emerald-400' },
                  { label: 'Revenue', value: `${(company.total_revenue / 1000000).toFixed(1)}M`, icon: <DollarSign size={12} />, color: 'text-amber-400' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[var(--bg-secondary)] rounded-lg p-3">
                    <div className={clsx('flex items-center gap-1.5 mb-1', stat.color)}>
                      {stat.icon}
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{stat.label}</span>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{stat.value}</p>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-[var(--text-muted)]">
                📍 {company.address} · Joined {new Date(company.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </p>
            </Card>
          ))}
        </div>
      )}

      <AddCompanyModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
