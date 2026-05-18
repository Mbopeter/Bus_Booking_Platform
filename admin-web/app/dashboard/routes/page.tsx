'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Search, Clock, DollarSign, ArrowRight, Edit2, Trash2, ToggleLeft } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal } from '@/components/ui';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface RouteRecord {
  id: number;
  origin: string;
  destination: string;
  distance_km: number;
  estimated_duration: string;
  base_price: number;
  is_active: boolean;
  schedules_count: number;
}

const mockRoutes: RouteRecord[] = [
  { id: 1, origin: 'Bamenda', destination: 'Douala', distance_km: 370, estimated_duration: '6h 30m', base_price: 5500, is_active: true, schedules_count: 4 },
  { id: 2, origin: 'Bamenda', destination: 'Bafoussam', distance_km: 85, estimated_duration: '2h 30m', base_price: 2500, is_active: true, schedules_count: 6 },
  { id: 3, origin: 'Bamenda', destination: 'Kumba', distance_km: 280, estimated_duration: '5h 00m', base_price: 4200, is_active: true, schedules_count: 2 },
  { id: 4, origin: 'Bafoussam', destination: 'Yaoundé', distance_km: 310, estimated_duration: '5h 00m', base_price: 4800, is_active: true, schedules_count: 3 },
  { id: 5, origin: 'Buea', destination: 'Douala', distance_km: 70, estimated_duration: '1h 30m', base_price: 1800, is_active: false, schedules_count: 0 },
  { id: 6, origin: 'Kumba', destination: 'Douala', distance_km: 215, estimated_duration: '4h 00m', base_price: 3800, is_active: true, schedules_count: 2 },
];

function AddRouteModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ origin: '', destination: '', distance_km: '', estimated_duration: '', base_price: '' });
  const [loading, setLoading] = useState(false);

  const cameroonCities = [
    { value: '', label: 'Select city...' },
    { value: 'Bamenda', label: 'Bamenda' },
    { value: 'Douala', label: 'Douala' },
    { value: 'Yaoundé', label: 'Yaoundé' },
    { value: 'Bafoussam', label: 'Bafoussam' },
    { value: 'Buea', label: 'Buea' },
    { value: 'Kumba', label: 'Kumba' },
    { value: 'Limbe', label: 'Limbe' },
    { value: 'Kumbo', label: 'Kumbo' },
    { value: 'Nkambe', label: 'Nkambe' },
    { value: 'Wum', label: 'Wum' },
    { value: 'Ngaoundéré', label: 'Ngaoundéré' },
    { value: 'Garoua', label: 'Garoua' },
    { value: 'Maroua', label: 'Maroua' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.origin || !form.destination) { toast.error('Please select origin and destination'); return; }
    if (form.origin === form.destination) { toast.error('Origin and destination cannot be the same'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success(`Route ${form.origin} → ${form.destination} created!`);
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Route" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={loading} onClick={handleSubmit}>Create Route</Button></>}
    >
      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Select id="route-origin" label="Origin City *" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} options={cameroonCities} />
          <Select id="route-destination" label="Destination City *" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} options={cameroonCities} />
        </div>
        {form.origin && form.destination && form.origin !== form.destination && (
          <div className="flex items-center gap-2 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <MapPin size={14} className="text-indigo-400" />
            <span className="text-xs text-indigo-400 font-semibold">{form.origin}</span>
            <ArrowRight size={12} className="text-indigo-400" />
            <span className="text-xs text-indigo-400 font-semibold">{form.destination}</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Input id="route-distance" label="Distance (km)" type="number" placeholder="370" value={form.distance_km} onChange={(e) => setForm({ ...form, distance_km: e.target.value })} />
          <Input id="route-duration" label="Estimated Duration" placeholder="6h 30m" value={form.estimated_duration} onChange={(e) => setForm({ ...form, estimated_duration: e.target.value })} />
        </div>
        <Input
          id="route-price"
          label="Base Price (FCFA)"
          type="number"
          placeholder="5500"
          value={form.base_price}
          onChange={(e) => setForm({ ...form, base_price: e.target.value })}
          icon={<DollarSign size={13} />}
        />
      </form>
    </Modal>
  );
}

export default function RoutesPage() {
  const [routes, setRoutes] = useState(mockRoutes);
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const filtered = routes.filter((r) =>
    r.origin.toLowerCase().includes(search.toLowerCase()) ||
    r.destination.toLowerCase().includes(search.toLowerCase())
  );

  const toggleRoute = (id: number) => {
    setRoutes((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      toast.success(`Route ${r.is_active ? 'deactivated' : 'activated'}`);
      return { ...r, is_active: !r.is_active };
    }));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Routes</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{routes.filter((r) => r.is_active).length} active routes · {routes.length} total</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Route</Button>
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          placeholder="Search routes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((route) => (
          <Card key={route.id} hover className="group animate-fadeInUp">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="text-sm font-bold text-[var(--text-primary)]">{route.origin}</span>
                </div>
                <div className="flex items-center gap-2 ml-1 mb-1">
                  <div className="w-0 border-l-2 border-dashed border-[var(--bg-border)] h-4 ml-0.5" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-sm font-bold text-[var(--text-primary)]">{route.destination}</span>
                </div>
              </div>
              <Badge label={route.is_active ? 'Active' : 'Inactive'} variant={route.is_active ? 'success' : 'danger'} dot />
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-[var(--bg-secondary)] rounded-lg p-2 text-center">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Distance</p>
                <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">{route.distance_km} km</p>
              </div>
              <div className="bg-[var(--bg-secondary)] rounded-lg p-2 text-center">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Duration</p>
                <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">{route.estimated_duration}</p>
              </div>
              <div className="bg-[var(--bg-secondary)] rounded-lg p-2 text-center">
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Schedules</p>
                <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">{route.schedules_count}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--bg-border)]">
              <div>
                <p className="text-[10px] text-[var(--text-muted)]">Base Price</p>
                <p className="text-sm font-bold text-emerald-400">FCFA {route.base_price.toLocaleString()}</p>
              </div>
              <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => toggleRoute(route.id)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-amber-500/20 text-[var(--text-muted)] hover:text-amber-400 transition-all">
                  <ToggleLeft size={12} />
                </button>
                <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-indigo-500/20 text-[var(--text-muted)] hover:text-indigo-400 transition-all">
                  <Edit2 size={12} />
                </button>
                <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-all">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <AddRouteModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
