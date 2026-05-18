'use client';

import React, { useState } from 'react';
import { BookOpen, Search, Eye, Download, RefreshCw, MapPin, Calendar, DollarSign, User } from 'lucide-react';
import { Card, Badge, Button, DataTable, Avatar, Modal } from '@/components/ui';
import { BookingStatus, PaymentStatus } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface BookingRecord {
  id: number;
  booking_reference: string;
  passenger_name: string;
  route: string;
  company: string;
  seats: string[];
  total_amount: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  created_at: string;
  departure: string;
}

const mockBookings: BookingRecord[] = [
  { id: 1, booking_reference: 'BK-20341', passenger_name: 'Emmanuel Fon', route: 'Bamenda → Douala', company: 'Nso Boys', seats: ['14A'], total_amount: 5500, status: 'confirmed', payment_status: 'completed', payment_method: 'MTN Mobile Money', created_at: '2025-05-18T06:30', departure: '2025-05-18T07:00' },
  { id: 2, booking_reference: 'BK-20340', passenger_name: 'Marie Njoku', route: 'Bafoussam → Yaoundé', company: 'Vatican Express', seats: ['7B', '7C'], total_amount: 9600, status: 'confirmed', payment_status: 'completed', payment_method: 'Orange Money', created_at: '2025-05-18T07:15', departure: '2025-05-18T09:30' },
  { id: 3, booking_reference: 'BK-20339', passenger_name: 'Alain Tchamba', route: 'Buea → Limbe', company: 'General Express', seats: ['22C'], total_amount: 2500, status: 'pending', payment_status: 'pending', payment_method: 'Stripe', created_at: '2025-05-18T08:00', departure: '2025-05-18T11:00' },
  { id: 4, booking_reference: 'BK-20338', passenger_name: 'Solange Mbi', route: 'Kumba → Douala', company: 'Moghamo Express', seats: ['31A'], total_amount: 3800, status: 'cancelled', payment_status: 'refunded', payment_method: 'MTN Mobile Money', created_at: '2025-05-17T10:00', departure: '2025-05-17T14:00' },
  { id: 5, booking_reference: 'BK-20337', passenger_name: 'Patrick Ngwa', route: 'Bamenda → Bafoussam', company: 'Amour Mezam', seats: ['5D'], total_amount: 3200, status: 'completed', payment_status: 'completed', payment_method: 'PayPal', created_at: '2025-05-15T06:00', departure: '2025-05-15T07:30' },
  { id: 6, booking_reference: 'BK-20336', passenger_name: 'Cécile Awung', route: 'Bamenda → Douala', company: 'Nso Boys', seats: ['18B', '18C', '18D'], total_amount: 16500, status: 'confirmed', payment_status: 'completed', payment_method: 'MTN Mobile Money', created_at: '2025-05-18T09:00', departure: '2025-05-18T14:00' },
];

const statusConfig: Record<BookingStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'neutral' | 'info' }> = {
  confirmed: { label: 'Confirmed', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  completed: { label: 'Completed', variant: 'neutral' },
};

const paymentConfig: Record<PaymentStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  completed: { label: 'Paid', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  failed: { label: 'Failed', variant: 'danger' },
  refunded: { label: 'Refunded', variant: 'info' },
};

const paymentMethodIcons: Record<string, string> = {
  'MTN Mobile Money': '📱',
  'Orange Money': '🟠',
  'Stripe': '💳',
  'PayPal': '🅿️',
};

function BookingDetailModal({ booking, isOpen, onClose }: { booking: BookingRecord | null; isOpen: boolean; onClose: () => void }) {
  if (!booking) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Booking ${booking.booking_reference}`} size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="success" icon={<Download size={13} />} size="sm">Download Receipt</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3 p-4 bg-[var(--bg-secondary)] rounded-xl">
          <Avatar name={booking.passenger_name} />
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">{booking.passenger_name}</p>
            <p className="text-xs text-[var(--text-muted)]">{booking.company}</p>
          </div>
          <div className="ml-auto flex gap-2">
            <Badge label={statusConfig[booking.status].label} variant={statusConfig[booking.status].variant} />
            <Badge label={paymentConfig[booking.payment_status].label} variant={paymentConfig[booking.payment_status].variant} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            { label: 'Route', value: booking.route, icon: <MapPin size={13} /> },
            { label: 'Departure', value: new Date(booking.departure).toLocaleString(), icon: <Calendar size={13} /> },
            { label: 'Seats', value: booking.seats.join(', '), icon: <User size={13} /> },
            { label: 'Amount', value: `FCFA ${booking.total_amount.toLocaleString()}`, icon: <DollarSign size={13} /> },
            { label: 'Payment', value: `${paymentMethodIcons[booking.payment_method]} ${booking.payment_method}`, icon: null },
            { label: 'Booked On', value: new Date(booking.created_at).toLocaleString(), icon: <Calendar size={13} /> },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-[var(--bg-secondary)] rounded-lg">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1 flex items-center gap-1">
                {item.icon}{item.label}
              </p>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export default function BookingsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);

  const filtered = mockBookings.filter((b) => {
    const matchSearch =
      b.booking_reference.toLowerCase().includes(search.toLowerCase()) ||
      b.passenger_name.toLowerCase().includes(search.toLowerCase()) ||
      b.route.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = mockBookings.filter((b) => b.payment_status === 'completed').reduce((sum, b) => sum + b.total_amount, 0);

  const columns = [
    {
      key: 'booking_reference',
      label: 'Reference',
      render: (row: BookingRecord) => <span className="font-mono text-xs text-indigo-400 font-bold">{row.booking_reference}</span>,
    },
    {
      key: 'passenger_name',
      label: 'Passenger',
      render: (row: BookingRecord) => (
        <div className="flex items-center gap-2">
          <Avatar name={row.passenger_name} size="sm" />
          <div>
            <p className="text-xs font-semibold">{row.passenger_name}</p>
            <p className="text-[10px] text-[var(--text-muted)]">{row.company}</p>
          </div>
        </div>
      ),
    },
    { key: 'route', label: 'Route', render: (row: BookingRecord) => <span className="text-xs text-[var(--text-muted)]">{row.route}</span> },
    {
      key: 'seats',
      label: 'Seats',
      render: (row: BookingRecord) => (
        <div className="flex gap-1">
          {row.seats.map((s) => (
            <span key={s} className="text-[10px] px-1.5 py-0.5 bg-indigo-500/20 text-indigo-400 rounded font-mono">{s}</span>
          ))}
        </div>
      ),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      render: (row: BookingRecord) => <span className="text-xs font-bold text-[var(--text-primary)]">FCFA {row.total_amount.toLocaleString()}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: BookingRecord) => <Badge label={statusConfig[row.status].label} variant={statusConfig[row.status].variant} dot />,
    },
    {
      key: 'payment_status',
      label: 'Payment',
      render: (row: BookingRecord) => <Badge label={paymentConfig[row.payment_status].label} variant={paymentConfig[row.payment_status].variant} />,
    },
    {
      key: 'actions',
      label: '',
      render: (row: BookingRecord) => (
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedBooking(row); }}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-indigo-500/20 text-[var(--text-muted)] hover:text-indigo-400 transition-all"
        >
          <Eye size={12} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Bookings</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{mockBookings.length} total bookings · FCFA {totalRevenue.toLocaleString()} revenue</p>
        </div>
        <Button variant="secondary" icon={<Download size={14} />} size="sm">Export CSV</Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {(['confirmed', 'pending', 'cancelled', 'completed'] as BookingStatus[]).map((s) => {
          const count = mockBookings.filter((b) => b.status === s).length;
          const { variant } = statusConfig[s];
          return (
            <Card key={s} hover onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)} className={clsx('cursor-pointer', statusFilter === s && 'border-indigo-500/50')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-muted)] capitalize mb-1">{s}</p>
                  <p className="text-2xl font-bold text-[var(--text-primary)]">{count}</p>
                </div>
                <Badge label={statusConfig[s].label} variant={variant} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Table */}
      <Card padding="none">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--bg-border)]">
          <div className="relative flex-1 max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <DataTable
          data={filtered as unknown as Record<string, unknown>[]}
          columns={columns as Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>}
          onRowClick={(row) => setSelectedBooking(row as unknown as BookingRecord)}
          emptyMessage="No bookings match your search."
        />
      </Card>

      <BookingDetailModal booking={selectedBooking} isOpen={!!selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}
