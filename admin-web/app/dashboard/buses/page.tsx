'use client';

import React, { useState } from 'react';
import { Bus, Plus, Search, Filter, Edit2, Trash2, ToggleLeft, Car, Users, Wifi } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal, DataTable, EmptyState } from '@/components/ui';
import { BusType } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface BusRecord {
  id: number;
  company_id: number;
  name: string;
  registration_number: string;
  type: BusType;
  capacity: number;
  amenities: string[];
  is_active: boolean;
  driver_name?: string;
  current_route?: string;
}

const mockBuses: BusRecord[] = [
  { id: 1, company_id: 1, name: 'Nso Boys Express 1', registration_number: 'NW-1234-A', type: 'luxury', capacity: 42, amenities: ['AC', 'WiFi', 'USB Charging', 'Reclining Seats'], is_active: true, driver_name: 'Emmanuel Fon', current_route: 'Bamenda → Douala' },
  { id: 2, company_id: 1, name: 'Nso Boys VIP 2', registration_number: 'NW-5678-B', type: 'vip', capacity: 35, amenities: ['AC', 'USB Charging', 'Water'], is_active: true, driver_name: 'Patrick Ngwa', current_route: 'Bamenda → Bafoussam' },
  { id: 3, company_id: 1, name: 'Nso Boys Standard 3', registration_number: 'NW-9012-C', type: 'standard', capacity: 55, amenities: ['Fan', 'Water'], is_active: false, driver_name: 'Alain Tchamba' },
  { id: 4, company_id: 1, name: 'Nso Boys VIP 4', registration_number: 'NW-3456-D', type: 'vip', capacity: 38, amenities: ['AC', 'USB Charging'], is_active: true, driver_name: 'Solange Mbi', current_route: 'Bamenda → Kumba' },
  { id: 5, company_id: 1, name: 'Nso Boys Luxury 5', registration_number: 'NW-7890-E', type: 'luxury', capacity: 30, amenities: ['AC', 'WiFi', 'USB Charging', 'Reclining Seats', 'TV'], is_active: true },
];

const typeConfig: Record<BusType, { label: string; variant: 'primary' | 'warning' | 'success' | 'neutral'; color: string }> = {
  luxury: { label: 'Luxury', variant: 'primary', color: 'from-purple-500 to-indigo-600' },
  vip: { label: 'VIP', variant: 'warning', color: 'from-amber-500 to-orange-600' },
  standard: { label: 'Standard', variant: 'neutral', color: 'from-slate-500 to-slate-600' },
};

const amenityIcons: Record<string, string> = {
  'AC': '❄️',
  'WiFi': '📶',
  'USB Charging': '🔌',
  'Reclining Seats': '💺',
  'Water': '💧',
  'TV': '📺',
  'Fan': '🌀',
};

function AddBusModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    name: '', registration_number: '', type: 'standard' as BusType,
    capacity: '', amenities: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  const allAmenities = ['AC', 'WiFi', 'USB Charging', 'Reclining Seats', 'Water', 'TV', 'Fan'];

  const toggleAmenity = (a: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a) ? prev.amenities.filter((x) => x !== a) : [...prev.amenities, a],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success(`Bus "${form.name}" added successfully!`);
    setLoading(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Bus"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={handleSubmit}>Add Bus</Button>
        </>
      }
    >
      <form className="space-y-4">
        <Input id="bus-name" label="Bus Name *" placeholder="e.g., Nso Boys Express 1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Input id="bus-reg" label="Registration Number *" placeholder="NW-XXXX-X" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} />
          <Input id="bus-capacity" label="Capacity (Seats) *" type="number" placeholder="42" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
        </div>
        <Select
          id="bus-type"
          label="Bus Type *"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value as BusType })}
          options={[
            { value: 'standard', label: '🚌 Standard' },
            { value: 'vip', label: '⭐ VIP' },
            { value: 'luxury', label: '💎 Luxury' },
          ]}
        />
        <div>
          <p className="text-sm font-medium text-[var(--text-secondary)] mb-2">Amenities</p>
          <div className="flex flex-wrap gap-2">
            {allAmenities.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  form.amenities.includes(a)
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-[var(--bg-secondary)] border-[var(--bg-border)] text-[var(--text-muted)] hover:border-indigo-500/40'
                )}
              >
                <span>{amenityIcons[a]}</span> {a}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function BusesPage() {
  const [buses, setBuses] = useState(mockBuses);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const filtered = buses.filter((b) => {
    const matchSearch = b.name.toLowerCase().includes(search.toLowerCase()) || b.registration_number.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || b.type === typeFilter;
    return matchSearch && matchType;
  });

  const toggleBusStatus = (id: number) => {
    setBuses((prev) => prev.map((b) => {
      if (b.id !== id) return b;
      toast.success(`Bus ${b.is_active ? 'deactivated' : 'activated'}`);
      return { ...b, is_active: !b.is_active };
    }));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Bus Fleet</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{buses.filter((b) => b.is_active).length} active · {buses.length} total buses</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Bus</Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {(['luxury', 'vip', 'standard'] as BusType[]).map((type) => {
          const count = buses.filter((b) => b.type === type).length;
          const { color } = typeConfig[type];
          return (
            <Card key={type} className="flex items-center gap-3" padding="sm">
              <div className={clsx('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center', color)}>
                <Bus size={16} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)] capitalize">{type} Buses</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{count}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            placeholder="Search buses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'luxury', 'vip', 'standard'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={clsx(
                'px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all',
                typeFilter === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[var(--bg-card)] border border-[var(--bg-border)] text-[var(--text-secondary)] hover:border-indigo-500/40'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Bus size={28} />} title="No buses found" description="Add a bus to your fleet to get started." action={<Button onClick={() => setAddModalOpen(true)} icon={<Plus size={14} />}>Add Bus</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((bus) => {
            const { label, variant, color } = typeConfig[bus.type];
            return (
              <Card key={bus.id} hover className="group animate-fadeInUp">
                <div className="flex items-start justify-between mb-4">
                  <div className={clsx('w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center', color)}>
                    <Bus size={18} className="text-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge label={label} variant={variant as 'primary' | 'warning' | 'neutral'} />
                    <Badge label={bus.is_active ? 'Active' : 'Inactive'} variant={bus.is_active ? 'success' : 'danger'} dot />
                  </div>
                </div>

                <h3 className="text-sm font-bold text-[var(--text-primary)] mb-0.5">{bus.name}</h3>
                <p className="text-xs font-mono text-indigo-400 mb-3">{bus.registration_number}</p>

                <div className="flex items-center gap-4 mb-3 text-xs text-[var(--text-muted)]">
                  <span className="flex items-center gap-1.5"><Users size={11} /> {bus.capacity} seats</span>
                  {bus.driver_name && <span className="flex items-center gap-1.5"><Car size={11} /> {bus.driver_name}</span>}
                </div>

                {bus.current_route && (
                  <div className="flex items-center gap-1.5 mb-3 px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-emerald-400 font-medium">{bus.current_route}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {bus.amenities.map((a) => (
                    <span key={a} className="text-[10px] px-2 py-0.5 bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-full text-[var(--text-muted)]">
                      {amenityIcons[a]} {a}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--bg-border)]">
                  <button
                    onClick={() => toggleBusStatus(bus.id)}
                    className="text-xs text-[var(--text-muted)] hover:text-indigo-400 flex items-center gap-1.5 transition-colors"
                  >
                    <ToggleLeft size={13} /> {bus.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <div className="flex gap-2">
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-indigo-500/20 text-[var(--text-muted)] hover:text-indigo-400 transition-all">
                      <Edit2 size={12} />
                    </button>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-all">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddBusModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
