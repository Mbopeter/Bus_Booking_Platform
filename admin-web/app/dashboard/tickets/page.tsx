'use client';

import React, { useState, useRef, useCallback } from 'react';
import { QrCode, Camera, CheckCircle, XCircle, Clock, Search, Ticket, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card, Badge, Button, Input, DataTable, Avatar } from '@/components/ui';
import { TicketStatus } from '@/types';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface TicketRecord {
  id: number;
  ticket_number: string;
  passenger_name: string;
  route: string;
  seat_number: string;
  departure: string;
  status: TicketStatus;
  booking_reference: string;
  scanned_at?: string;
  amount: number;
}

const mockTickets: TicketRecord[] = [
  { id: 1, ticket_number: 'TK-20341-A', passenger_name: 'Emmanuel Fon', route: 'Bamenda → Douala', seat_number: '14A', departure: '2025-05-18 07:00', status: 'used', booking_reference: 'BK-20341', scanned_at: '2025-05-18 06:52', amount: 5500 },
  { id: 2, ticket_number: 'TK-20340-A', passenger_name: 'Marie Njoku', route: 'Bafoussam → Yaoundé', seat_number: '7B', departure: '2025-05-18 09:30', status: 'valid', booking_reference: 'BK-20340', amount: 4800 },
  { id: 3, ticket_number: 'TK-20339-A', passenger_name: 'Alain Tchamba', route: 'Buea → Limbe', seat_number: '22C', departure: '2025-05-18 11:00', status: 'valid', booking_reference: 'BK-20339', amount: 2500 },
  { id: 4, ticket_number: 'TK-20338-B', passenger_name: 'Solange Mbi', route: 'Kumba → Douala', seat_number: '31A', departure: '2025-05-17 14:00', status: 'cancelled', booking_reference: 'BK-20338', amount: 3800 },
  { id: 5, ticket_number: 'TK-20337-A', passenger_name: 'Patrick Ngwa', route: 'Bamenda → Bafoussam', seat_number: '5D', departure: '2025-05-15 07:30', status: 'expired', booking_reference: 'BK-20337', amount: 3200 },
  { id: 6, ticket_number: 'TK-20336-A', passenger_name: 'Cécile Awung', route: 'Bamenda → Douala', seat_number: '18B', departure: '2025-05-18 14:00', status: 'valid', booking_reference: 'BK-20336', amount: 5500 },
];

const statusConfig: Record<TicketStatus, { label: string; variant: 'success' | 'info' | 'danger' | 'warning'; icon: React.ReactNode; color: string }> = {
  valid: { label: 'Valid', variant: 'success', icon: <CheckCircle size={14} />, color: 'text-emerald-400' },
  used: { label: 'Used', variant: 'info', icon: <CheckCircle size={14} />, color: 'text-blue-400' },
  cancelled: { label: 'Cancelled', variant: 'danger', icon: <XCircle size={14} />, color: 'text-red-400' },
  expired: { label: 'Expired', variant: 'warning', icon: <Clock size={14} />, color: 'text-amber-400' },
};

// QR Scanner Component
function QRScanner({ onScan }: { onScan: (code: string) => void }) {
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [simulateResult, setSimulateResult] = useState<{ status: TicketStatus; ticket?: TicketRecord } | null>(null);

  const handleManualScan = () => {
    if (!manualCode.trim()) {
      toast.error('Please enter a ticket code');
      return;
    }
    setScanning(true);
    setTimeout(() => {
      const found = mockTickets.find((t) => t.ticket_number === manualCode.trim());
      if (found) {
        setSimulateResult({ status: found.status, ticket: found });
        onScan(manualCode);
      } else {
        setSimulateResult({ status: 'cancelled' });
        toast.error('Ticket not found');
      }
      setScanning(false);
    }, 1500);
  };

  const simulateScan = () => {
    const validTickets = mockTickets.filter((t) => t.status === 'valid');
    const randomTicket = validTickets[Math.floor(Math.random() * validTickets.length)];
    if (randomTicket) {
      setManualCode(randomTicket.ticket_number);
      setScanning(true);
      setTimeout(() => {
        setSimulateResult({ status: 'valid', ticket: randomTicket });
        toast.success(`Ticket ${randomTicket.ticket_number} validated!`);
        setScanning(false);
      }, 1800);
    }
  };

  const reset = () => {
    setManualCode('');
    setSimulateResult(null);
  };

  return (
    <Card className="h-full" padding="md">
      <div className="flex items-center gap-2 mb-5">
        <QrCode size={18} className="text-indigo-400" />
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">QR Ticket Scanner</h3>
      </div>

      {/* Scanner viewport */}
      <div className="relative aspect-square max-h-52 mx-auto mb-5 rounded-2xl overflow-hidden bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--bg-border)] flex items-center justify-center">
        {simulateResult ? (
          <div className={clsx(
            'absolute inset-0 flex flex-col items-center justify-center gap-3',
            simulateResult.status === 'valid' ? 'bg-emerald-500/10' : 'bg-red-500/10'
          )}>
            {simulateResult.status === 'valid' ? (
              <>
                <CheckCircle size={48} className="text-emerald-400" />
                <p className="text-emerald-400 font-bold text-base">TICKET VALID</p>
                {simulateResult.ticket && (
                  <div className="text-center px-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{simulateResult.ticket.passenger_name}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">{simulateResult.ticket.route}</p>
                    <p className="text-[10px] text-emerald-400 font-mono mt-1">Seat {simulateResult.ticket.seat_number}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <XCircle size={48} className="text-red-400" />
                <p className="text-red-400 font-bold text-base">TICKET INVALID</p>
                <p className="text-xs text-[var(--text-muted)]">Status: {simulateResult.status}</p>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center px-4">
            {scanning ? (
              <>
                <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                <p className="text-xs text-indigo-400 font-medium">Validating ticket...</p>
              </>
            ) : (
              <>
                <QrCode size={40} className="text-[var(--text-muted)] opacity-50" />
                <p className="text-xs text-[var(--text-muted)]">Scan a QR code or enter ticket number below</p>
              </>
            )}
          </div>
        )}
        {/* Corner guides */}
        {!simulateResult && !scanning && (
          <>
            <div className="absolute top-3 left-3 w-8 h-8 border-l-2 border-t-2 border-indigo-500 rounded-tl-lg" />
            <div className="absolute top-3 right-3 w-8 h-8 border-r-2 border-t-2 border-indigo-500 rounded-tr-lg" />
            <div className="absolute bottom-3 left-3 w-8 h-8 border-l-2 border-b-2 border-indigo-500 rounded-bl-lg" />
            <div className="absolute bottom-3 right-3 w-8 h-8 border-r-2 border-b-2 border-indigo-500 rounded-br-lg" />
          </>
        )}
      </div>

      {/* Manual input */}
      <div className="flex gap-2 mb-3">
        <Input
          id="qr-ticket-input"
          placeholder="Enter ticket number (e.g., TK-20340-A)"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleManualScan()}
          className="flex-1 text-xs"
        />
        <Button onClick={handleManualScan} loading={scanning} size="sm">
          Validate
        </Button>
      </div>

      <div className="flex gap-2">
        <Button onClick={simulateScan} variant="secondary" size="sm" className="flex-1" icon={<Camera size={13} />}>
          Simulate Scan
        </Button>
        {simulateResult && (
          <Button onClick={reset} variant="ghost" size="sm" icon={<RefreshCw size={13} />}>
            Reset
          </Button>
        )}
      </div>

      <div className="mt-4 p-3 bg-[var(--bg-secondary)] rounded-xl">
        <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-2">Today&apos;s Scan Stats</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Validated', value: 89, color: 'text-emerald-400' },
            { label: 'Invalid', value: 3, color: 'text-red-400' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className={clsx('text-lg font-bold', s.color)}>{s.value}</p>
              <p className="text-[10px] text-[var(--text-muted)]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function TicketsPage() {
  const [tickets] = useState(mockTickets);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = tickets.filter((t) => {
    const matchSearch =
      t.ticket_number.toLowerCase().includes(search.toLowerCase()) ||
      t.passenger_name.toLowerCase().includes(search.toLowerCase()) ||
      t.booking_reference.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const columns = [
    {
      key: 'ticket_number',
      label: 'Ticket #',
      render: (row: TicketRecord) => (
        <span className="font-mono text-xs text-indigo-400 font-semibold">{row.ticket_number}</span>
      ),
    },
    {
      key: 'passenger_name',
      label: 'Passenger',
      render: (row: TicketRecord) => (
        <div className="flex items-center gap-2">
          <Avatar name={row.passenger_name} size="sm" />
          <span className="text-xs font-medium">{row.passenger_name}</span>
        </div>
      ),
    },
    { key: 'route', label: 'Route', render: (row: TicketRecord) => <span className="text-xs text-[var(--text-muted)]">{row.route}</span> },
    { key: 'seat_number', label: 'Seat', render: (row: TicketRecord) => <span className="font-mono text-xs font-semibold">{row.seat_number}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (row: TicketRecord) => (
        <Badge label={statusConfig[row.status].label} variant={statusConfig[row.status].variant} dot />
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row: TicketRecord) => <span className="text-xs font-semibold">FCFA {row.amount.toLocaleString()}</span>,
    },
    {
      key: 'scanned_at',
      label: 'Scanned At',
      render: (row: TicketRecord) => (
        <span className="text-xs text-[var(--text-muted)]">{row.scanned_at ? new Date(row.scanned_at).toLocaleTimeString() : '—'}</span>
      ),
    },
  ];

  // Status counts
  const statusCounts = (['valid', 'used', 'cancelled', 'expired'] as TicketStatus[]).map((s) => ({
    status: s,
    count: tickets.filter((t) => t.status === s).length,
    ...statusConfig[s],
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Tickets & QR Validation</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tickets.length} total tickets · Scan QR codes to validate</p>
        </div>
      </div>

      {/* Status summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statusCounts.map(({ status, count, label, variant, icon, color }) => (
          <Card
            key={status}
            hover
            className={clsx('cursor-pointer', statusFilter === status && 'border-indigo-500/50')}
            onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={clsx('w-8 h-8 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center', color)}>
                {icon}
              </div>
              <span className="text-2xl font-bold text-[var(--text-primary)]">{count}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{label} Tickets</p>
          </Card>
        ))}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Tickets Table */}
        <Card className="xl:col-span-2" padding="none">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--bg-border)]">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                placeholder="Search by ticket #, passenger, booking..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[var(--bg-secondary)] border border-[var(--bg-border)] rounded-lg pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex gap-1.5">
              {(['all', 'valid', 'used', 'cancelled', 'expired'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={clsx(
                    'px-2.5 py-1.5 rounded-lg text-[10px] font-semibold capitalize transition-all',
                    statusFilter === s
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[var(--bg-secondary)] border border-[var(--bg-border)] text-[var(--text-muted)] hover:border-indigo-500/40'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <DataTable data={filtered as unknown as Record<string, unknown>[]} columns={columns as Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>} emptyMessage="No tickets match your search." />
        </Card>

        {/* QR Scanner */}
        <QRScanner onScan={(code) => console.log('Scanned:', code)} />
      </div>
    </div>
  );
}
