'use client';

import React, { useState } from 'react';
import { Clock, Plus, Calendar, Bus, MapPin, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal } from '@/components/ui';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface ScheduleRecord {
  id: number; route: string; bus: string; driver: string;
  departure_time: string; arrival_time: string; date: string;
  price: number; booked_seats: number; total_seats: number;
  status: 'scheduled' | 'departed' | 'arrived' | 'cancelled';
}

const mockSchedules: ScheduleRecord[] = [
  { id: 1, route: 'Bamenda → Douala', bus: 'NSO-001 (Luxury)', driver: 'Emmanuel Fon', departure_time: '07:00', arrival_time: '13:30', date: '2025-05-18', price: 5500, booked_seats: 38, total_seats: 42, status: 'departed' },
  { id: 2, route: 'Bamenda → Bafoussam', bus: 'NSO-003 (VIP)', driver: 'Patrick Ngwa', departure_time: '09:30', arrival_time: '12:00', date: '2025-05-18', price: 2500, booked_seats: 35, total_seats: 35, status: 'departed' },
  { id: 3, route: 'Bamenda → Douala', bus: 'NSO-002 (VIP)', driver: 'Alain Tchamba', departure_time: '14:00', arrival_time: '20:30', date: '2025-05-18', price: 5000, booked_seats: 28, total_seats: 42, status: 'scheduled' },
  { id: 4, route: 'Bamenda → Kumba', bus: 'NSO-005 (Standard)', driver: 'TBD', departure_time: '16:00', arrival_time: '22:00', date: '2025-05-18', price: 4200, booked_seats: 14, total_seats: 38, status: 'scheduled' },
  { id: 5, route: 'Bamenda → Douala', bus: 'NSO-001 (Luxury)', driver: 'Emmanuel Fon', departure_time: '07:00', arrival_time: '13:30', date: '2025-05-19', price: 5500, booked_seats: 12, total_seats: 42, status: 'scheduled' },
];

const statusConfig = {
  scheduled: { label: 'Scheduled', variant: 'neutral' as const },
  departed: { label: 'Departed', variant: 'info' as const },
  arrived: { label: 'Arrived', variant: 'success' as const },
  cancelled: { label: 'Cancelled', variant: 'danger' as const },
};

function AddScheduleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ route_id: '', bus_id: '', date: '', departure_time: '', price: '' });
  const [loading, setLoading] = useState(false);

  const routes = [
    { value: '', label: 'Select route...' },
    { value: '1', label: 'Bamenda → Douala' },
    { value: '2', label: 'Bamenda → Bafoussam' },
    { value: '3', label: 'Bamenda → Kumba' },
    { value: '4', label: 'Bafoussam → Yaoundé' },
  ];
  const buses = [
    { value: '', label: 'Select bus...' },
    { value: '1', label: 'NSO-001 (Luxury, 42 seats)' },
    { value: '2', label: 'NSO-002 (VIP, 38 seats)' },
    { value: '3', label: 'NSO-003 (Standard, 55 seats)' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1400));
    toast.success('Schedule created successfully!');
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Schedule" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={loading} onClick={handleSubmit}>Create Schedule</Button></>}>
      <form className="space-y-4">
        <Select id="sched-route" label="Route *" value={form.route_id} onChange={(e) => setForm({...form, route_id: e.target.value})} options={routes} />
        <Select id="sched-bus" label="Assign Bus *" value={form.bus_id} onChange={(e) => setForm({...form, bus_id: e.target.value})} options={buses} />
        <div className="grid grid-cols-2 gap-3">
          <Input id="sched-date" label="Date *" type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
          <Input id="sched-dep" label="Departure Time *" type="time" value={form.departure_time} onChange={(e) => setForm({...form, departure_time: e.target.value})} />
        </div>
        <Input id="sched-price" label="Ticket Price (FCFA) *" type="number" placeholder="5500" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} />
      </form>
    </Modal>
  );
}

export default function SchedulesPage() {
  const [schedules] = useState(mockSchedules);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2025-05-18');

  const filtered = schedules.filter((s) => s.date === selectedDate);

  const dates = [...new Set(schedules.map((s) => s.date))].sort();

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Schedules</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{filtered.length} trips scheduled for {new Date(selectedDate).toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={15} />}>Add Schedule</Button>
      </div>

      {/* Date Picker */}
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-card)] border border-[var(--bg-border)] text-[var(--text-muted)] hover:border-indigo-500/40 transition-all">
          <ChevronLeft size={14} />
        </button>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {dates.map((d) => (
            <button key={d} onClick={() => setSelectedDate(d)}
              className={clsx('flex-shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all border', selectedDate === d
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-[var(--bg-card)] border-[var(--bg-border)] text-[var(--text-secondary)] hover:border-indigo-500/40')}>
              {new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
            </button>
          ))}
        </div>
        <button className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-card)] border border-[var(--bg-border)] text-[var(--text-muted)] hover:border-indigo-500/40 transition-all">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Schedule Cards */}
      <div className="space-y-3">
        {filtered.map((sched) => {
          const occupancy = Math.round((sched.booked_seats / sched.total_seats) * 100);
          const cfg = statusConfig[sched.status];
          return (
            <Card key={sched.id} hover className="animate-fadeInUp">
              <div className="flex items-center gap-4 flex-wrap">
                {/* Time */}
                <div className="text-center w-16 flex-shrink-0">
                  <p className="text-lg font-bold text-indigo-400">{sched.departure_time}</p>
                  <div className="w-0.5 h-3 bg-[var(--bg-border)] mx-auto my-0.5" />
                  <p className="text-xs text-[var(--text-muted)]">{sched.arrival_time}</p>
                </div>

                <div className="w-px h-12 bg-[var(--bg-border)] flex-shrink-0 hidden sm:block" />

                {/* Route */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <MapPin size={13} className="text-indigo-400 flex-shrink-0" />
                    <p className="text-sm font-bold text-[var(--text-primary)]">{sched.route}</p>
                    <Badge label={cfg.label} variant={cfg.variant} dot={sched.status !== 'cancelled'} />
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-[var(--text-muted)] flex-wrap">
                    <span className="flex items-center gap-1"><Bus size={10} /> {sched.bus}</span>
                    <span className="flex items-center gap-1"><Users size={10} /> {sched.driver}</span>
                    <span className="font-semibold text-emerald-400">FCFA {sched.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Occupancy */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-[var(--text-muted)] mb-1">{sched.booked_seats}/{sched.total_seats} seats</p>
                  <div className="w-24 h-2 bg-[var(--bg-border)] rounded-full overflow-hidden">
                    <div className={clsx('h-full rounded-full transition-all', occupancy >= 90 ? 'bg-red-500' : occupancy >= 70 ? 'bg-amber-500' : 'bg-emerald-500')} style={{ width: `${occupancy}%` }} />
                  </div>
                  <p className={clsx('text-[10px] font-semibold mt-0.5', occupancy >= 90 ? 'text-red-400' : occupancy >= 70 ? 'text-amber-400' : 'text-emerald-400')}>{occupancy}% full</p>
                </div>
              </div>
            </Card>
          );
        })}

        {filtered.length === 0 && (
          <Card padding="lg" className="text-center">
            <Clock size={32} className="text-[var(--text-muted)] mx-auto mb-3 opacity-50" />
            <p className="text-sm text-[var(--text-muted)]">No schedules for this date.</p>
            <Button onClick={() => setAddModalOpen(true)} icon={<Plus size={14} />} size="sm" className="mt-4">Add Schedule</Button>
          </Card>
        )}
      </div>

      <AddScheduleModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
