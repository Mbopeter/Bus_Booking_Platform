<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Seat;
use App\Models\Ticket;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    /**
     * Get the authenticated admin's company_id (or null for super admin).
     */
    private function companyId(): ?int
    {
        $user = auth()->user();
        return $user->role->name === 'super_admin' ? null : $user->company_id;
    }

    // ─── Super Admin: All bookings ────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        $bookings = Booking::with(['user', 'schedule.route', 'schedule.bus', 'company'])
            ->when($request->company_id, fn($q) => $q->where('company_id', $request->company_id))
            ->when($request->status,     fn($q) => $q->where('status', $request->status))
            ->when($request->search, function ($q) use ($request) {
                $q->where('booking_reference', 'like', "%{$request->search}%")
                  ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$request->search}%"));
            })
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json(['success' => true, 'data' => $bookings]);
    }

    // ─── Semi Admin: Company bookings ─────────────────────────────
    public function companyBookings(Request $request): JsonResponse
    {
        $companyId = $this->companyId();

        $bookings = Booking::with(['user', 'schedule.route', 'schedule.bus'])
            ->where('company_id', $companyId) // SECURITY: always filter by company
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->search, function ($q) use ($request) {
                $q->where('booking_reference', 'like', "%{$request->search}%")
                  ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$request->search}%"));
            })
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json(['success' => true, 'data' => $bookings]);
    }

    // ─── Customer: Create booking ─────────────────────────────────
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'schedule_id'  => 'required|exists:schedules,id',
            'seat_ids'     => 'required|array|min:1|max:6',
            'seat_ids.*'   => 'exists:seats,id',
            'payment_method' => 'required|in:stripe,paypal,mtn_momo,orange_money',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        DB::beginTransaction();
        try {
            // Verify schedule exists and is active
            $schedule = \App\Models\Schedule::findOrFail($request->schedule_id);
            if ($schedule->status !== 'scheduled') {
                return response()->json(['success' => false, 'message' => 'This schedule is not accepting bookings.'], 422);
            }

            // Lock & verify seats
            $seats = Seat::whereIn('id', $request->seat_ids)
                ->where('schedule_id', $request->schedule_id)
                ->lockForUpdate()
                ->get();

            foreach ($seats as $seat) {
                if ($seat->status !== 'available') {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Seat {$seat->seat_number} is no longer available.",
                    ], 422);
                }
            }

            // Calculate total
            $total = $seats->sum(fn($seat) => $schedule->price + $seat->price_modifier);

            // Create booking
            $booking = Booking::create([
                'booking_reference' => 'BK-' . strtoupper(Str::random(8)),
                'company_id'        => $schedule->company_id,
                'user_id'           => auth()->id(),
                'schedule_id'       => $schedule->id,
                'total_amount'      => $total,
                'status'            => 'pending',
                'payment_status'    => 'pending',
                'payment_method'    => $request->payment_method,
            ]);

            // Reserve seats (with 15-minute timeout)
            $reservedUntil = now()->addMinutes(15);
            foreach ($seats as $seat) {
                $seat->update([
                    'status'         => 'reserved',
                    'reserved_at'    => now(),
                    'reserved_until' => $reservedUntil,
                ]);
                \App\Models\BookingSeat::create([
                    'booking_id' => $booking->id,
                    'seat_id'    => $seat->id,
                    'company_id' => $schedule->company_id,
                ]);
            }

            // Update available seats count
            $schedule->decrement('available_seats', $seats->count());

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Booking created. Please complete payment within 15 minutes.',
                'data'    => $booking->load('schedule.route'),
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Booking failed: ' . $e->getMessage()], 500);
        }
    }

    // ─── Show booking ─────────────────────────────────────────────
    public function show(int $id): JsonResponse
    {
        $query = Booking::with(['user', 'schedule.route', 'schedule.bus', 'tickets', 'seats', 'payment']);
        $companyId = $this->companyId();

        if ($companyId) {
            $query->where('company_id', $companyId); // SECURITY
        }

        $booking = $query->findOrFail($id);
        return response()->json(['success' => true, 'data' => $booking]);
    }

    // ─── Update booking status ────────────────────────────────────
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,confirmed,cancelled,completed',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $query = Booking::query();
        $companyId = $this->companyId();
        if ($companyId) {
            $query->where('company_id', $companyId); // SECURITY
        }

        $booking = $query->findOrFail($id);
        $oldStatus = $booking->status;
        $booking->update(['status' => $request->status]);

        AuditLog::create([
            'user_id'     => auth()->id(),
            'company_id'  => $booking->company_id,
            'action'      => 'BOOKING_STATUS_UPDATED',
            'entity_type' => 'Booking',
            'entity_id'   => $booking->id,
            'old_values'  => ['status' => $oldStatus],
            'new_values'  => ['status' => $request->status],
            'ip_address'  => request()->ip(),
        ]);

        return response()->json(['success' => true, 'data' => $booking]);
    }

    // ─── Cancel booking ───────────────────────────────────────────
    public function cancel(Request $request, int $id): JsonResponse
    {
        $booking = Booking::where('user_id', auth()->id())->findOrFail($id);

        if (in_array($booking->status, ['cancelled', 'completed'])) {
            return response()->json(['success' => false, 'message' => 'This booking cannot be cancelled.'], 422);
        }

        DB::transaction(function () use ($booking, $request) {
            $booking->update([
                'status'              => 'cancelled',
                'cancelled_at'        => now(),
                'cancellation_reason' => $request->reason,
            ]);

            // Free seats
            \App\Models\BookingSeat::where('booking_id', $booking->id)
                ->with('seat')
                ->get()
                ->each(fn($bs) => $bs->seat->update(['status' => 'available', 'reserved_at' => null, 'reserved_until' => null]));

            // Restore available seats count
            $booking->schedule->increment('available_seats', $booking->seats()->count());

            // Mark tickets cancelled
            Ticket::where('booking_id', $booking->id)->update(['status' => 'cancelled']);
        });

        return response()->json(['success' => true, 'message' => 'Booking cancelled successfully.']);
    }

    // ─── Customer: My bookings ────────────────────────────────────
    public function myBookings(Request $request): JsonResponse
    {
        $bookings = Booking::with(['schedule.route', 'schedule.bus', 'tickets'])
            ->where('user_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 10);

        return response()->json(['success' => true, 'data' => $bookings]);
    }
}
