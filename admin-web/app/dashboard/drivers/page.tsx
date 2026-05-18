'use client';

import React, { useState } from 'react';
import { Car, Plus, Search, Star, Phone, Mail, FileText } from 'lucide-react';
import { Card, Badge, Button, Input, Modal, Avatar, EmptyState } from '@/components/ui';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface DriverRecord {
  id: number; name: string; email: string; phone: string;
  license_number: string; license_expiry: string;
  is_active: boolean; total_trips: number; rating: number;
  current_bus?: string; status: 'available' | 'on_trip' | 'off_duty';
}

const mockDrivers: DriverRecord[] = [
  { id: 1, name: 'Emmanuel Fon', email: 'e.fon@nsoboys.cm', phone: '+237677001122', license_number: 'CM-DL-23041', license_expiry: '2027-03-15', is_active: true, total_trips: 342, rating: 4.8, current_bus: 'NSO-001', status: 'on_trip' },
  { id: 2, name: 'Patrick Ngwa', email: 'p.ngwa@nsoboys.cm', phone: '+237699223344', license_number: 'CM-DL-19872', license_expiry: '2026-11-30', is_active: true, total_trips: 218, rating: 4.6, current_bus: 'NSO-003', status: 'on_trip' },
  { id: 3, name: 'Alain Tchamba', email: 'a.tchamba@nsoboys.cm', phone: '+237655445566', license_number: 'CM-DL-21034', license_expiry: '2025-07-20', is_active: true, total_trips: 178, rating: 4.5, status: 'available' },
  { id: 4, name: 'Solange Mbi', email: 's.mbi@nsoboys.cm', phone: '+237688667788', license_number: 'CM-DL-22561', license_expiry: '2028-01-10', is_active: false, total_trips: 89, rating: 4.2, status: 'off_duty' },
];

const driverStatusConfig = {
  on_trip: { label: 'On Trip', variant: 'info' as const, dot: true },
  available: { label: 'Available', variant: 'success' as const, dot: true },
  off_duty: { label: 'Off Duty', variant: 'neutral' as const, dot: false },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map((s) => (
        <Star key={s} size={11} className={s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-[var(--bg-border)]'} />
      ))}
      <span className="text-xs font-semibold text-[var(--text-primary)] ml-1">{rating}</span>
    </div>
  );
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState(mockDrivers);
  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', phone:'', license_number:'', license_expiry:'' });
  const [loading, setLoading] = useState(false);

  const filtered = drivers.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.license_number.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1400));
    toast.success(`Driver "${form.name}" added!`);
    setLoading(false);
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Drivers</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{drivers.filter((d) => d.is_active).length} active · {drivers.filter((d) => d.status === 'on_trip').length} on trip</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Driver</Button>
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input type="search" placeholder="Search drivers..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Car size={28} />} title="No drivers found" action={<Button onClick={() => setAddModalOpen(true)} icon={<Plus size={14} />} size="sm">Add Driver</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((driver) => {
            const sc = driverStatusConfig[driver.status];
            const expiringSoon = new Date(driver.license_expiry) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
            return (
              <Card key={driver.id} hover className="group">
                <div className="flex items-start gap-3 mb-4">
                  <Avatar name={driver.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">{driver.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1"><Mail size={10}/> {driver.email}</p>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1"><Phone size={10}/> {driver.phone}</p>
                  </div>
                  <Badge label={sc.label} variant={sc.variant} dot={sc.dot} />
                </div>

                <StarRating rating={driver.rating} />

                <div className="grid grid-cols-2 gap-2 my-3">
                  <div className="bg-[var(--bg-secondary)] rounded-lg p-2 text-center">
                    <p className="text-[10px] text-[var(--text-muted)]">Total Trips</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{driver.total_trips}</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] rounded-lg p-2 text-center">
                    <p className="text-[10px] text-[var(--text-muted)]">Rating</p>
                    <p className="text-sm font-bold text-amber-400">{driver.rating}/5</p>
                  </div>
                </div>

                {driver.current_bus && (
                  <div className="flex items-center gap-2 mb-2 px-2.5 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <Car size={11} className="text-blue-400" />
                    <span className="text-xs text-blue-400 font-medium">Bus: {driver.current_bus}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-1">
                  <FileText size={11} className="text-[var(--text-muted)]" />
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">{driver.license_number}</span>
                  {expiringSoon && <span className="text-[10px] text-amber-400 font-semibold">⚠ Expiring soon</span>}
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">License expires: {new Date(driver.license_expiry).toLocaleDateString()}</p>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Driver" size="md"
        footer={<><Button variant="secondary" onClick={() => setAddModalOpen(false)}>Cancel</Button><Button loading={loading} onClick={handleAdd}>Add Driver</Button></>}>
        <form className="space-y-4">
          <Input id="drv-name" label="Full Name *" placeholder="Driver name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Input id="drv-email" label="Email" type="email" placeholder="driver@company.cm" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
            <Input id="drv-phone" label="Phone *" placeholder="+237 6XX XXX XXX" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input id="drv-license" label="License Number *" placeholder="CM-DL-XXXXX" value={form.license_number} onChange={(e) => setForm({...form, license_number: e.target.value})} />
            <Input id="drv-expiry" label="License Expiry *" type="date" value={form.license_expiry} onChange={(e) => setForm({...form, license_expiry: e.target.value})} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
