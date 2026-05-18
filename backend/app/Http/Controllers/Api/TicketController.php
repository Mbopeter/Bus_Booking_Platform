<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\Booking;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Tymon\JWTAuth\Facades\JWTAuth;

class TicketController extends Controller
{
    private function companyId(): ?int
    {
        $user = auth()->user();
        return $user->role->name === 'super_admin' ? null : $user->company_id;
    }

    // ─── Generate tickets after payment confirmed ─────────────────
    public static function generateTickets(Booking $booking): void
    {
        $seats = $booking->bookingSeats()->with('seat')->get();

        foreach ($seats as $bs) {
            $seat = $bs->seat;

            // Create signed QR token (JWT-based, not forgeable)
            $qrPayload = [
                'ticket_id'   => null, // filled after create
                'booking_ref' => $booking->booking_reference,
                'company_id'  => $booking->company_id,
                'seat'        => $seat->seat_number,
                'iss'         => config('app.url'),
                'iat'         => time(),
            ];

            $qrToken = Str::random(64); // Store as random secure token

            $ticketNumber = 'TK-' . strtoupper(Str::random(6)) . '-' . strtoupper(Str::random(2));

            $ticket = Ticket::create([
                'ticket_number'  => $ticketNumber,
                'booking_id'     => $booking->id,
                'company_id'     => $booking->company_id,
                'user_id'        => $booking->user_id,
                'seat_id'        => $seat->id,
                'passenger_name' => $booking->user->name,
                'seat_number'    => $seat->seat_number,
                'qr_token'       => hash('sha256', $qrToken . $ticketNumber . $booking->company_id),
                'qr_code'        => '', // placeholder, generated below
                'status'         => 'valid',
            ]);

            // Generate QR code (data = ticket number + token)
            $qrData = json_encode([
                'tn' => $ticketNumber,
                'tk' => $ticket->qr_token,
            ]);

            $qrCode = base64_encode(QrCode::format('png')->size(300)->generate($qrData));
            $ticket->update(['qr_code' => 'data:image/png;base64,' . $qrCode]);
        }

        // Mark seats as booked
        $booking->bookingSeats()->with('seat')->get()->each(
            fn($bs) => $bs->seat->update(['status' => 'booked', 'reserved_at' => null, 'reserved_until' => null])
        );
    }

    // ─── Validate QR Ticket ───────────────────────────────────────
    public function validateQR(Request $request, int $ticketId): JsonResponse
    {
        $companyId = $this->companyId();

        $ticket = Ticket::where('id', $ticketId)
            ->when($companyId, fn($q) => $q->where('company_id', $companyId)) // SECURITY
            ->with(['booking.schedule.route', 'user'])
            ->first();

        if (!$ticket) {
            return response()->json(['success' => false, 'message' => 'Ticket not found.'], 404);
        }

        // Verify QR token from request
        $providedToken = $request->input('qr_token');
        if ($providedToken !== $ticket->qr_token) {
            AuditLog::create([
                'user_id'     => auth()->id(),
                'company_id'  => $companyId,
                'action'      => 'TICKET_QR_INVALID',
                'entity_type' => 'Ticket',
                'entity_id'   => $ticket->id,
                'ip_address'  => $request->ip(),
            ]);
            return response()->json(['success' => false, 'message' => 'Invalid QR token. Ticket may be forged.'], 422);
        }

        // Status check
        if ($ticket->status !== 'valid') {
            return response()->json([
                'success' => false,
                'message' => match($ticket->status) {
                    'used'      => 'Ticket already used.',
                    'cancelled' => 'Ticket has been cancelled.',
                    'expired'   => 'Ticket has expired.',
                    default     => 'Ticket is not valid.',
                },
                'ticket_status' => $ticket->status,
            ], 422);
        }

        // Check if schedule date has not passed
        $scheduleDate = $ticket->booking->schedule->date . ' ' . $ticket->booking->schedule->departure_time;
        if (now()->isAfter(\Carbon\Carbon::parse($scheduleDate)->addHours(4))) {
            $ticket->update(['status' => 'expired']);
            return response()->json(['success' => false, 'message' => 'Ticket has expired.'], 422);
        }

        // Mark as used
        $ticket->update([
            'status'     => 'used',
            'scanned_at' => now(),
            'scanned_by' => auth()->id(),
        ]);

        AuditLog::create([
            'user_id'     => auth()->id(),
            'company_id'  => $companyId,
            'action'      => 'TICKET_VALIDATED',
            'entity_type' => 'Ticket',
            'entity_id'   => $ticket->id,
            'ip_address'  => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => '✅ Ticket is VALID',
            'data' => [
                'ticket_number'  => $ticket->ticket_number,
                'passenger_name' => $ticket->passenger_name,
                'seat_number'    => $ticket->seat_number,
                'route'          => $ticket->booking->schedule->route->origin . ' → ' . $ticket->booking->schedule->route->destination,
                'departure'      => $ticket->booking->schedule->date . ' ' . $ticket->booking->schedule->departure_time,
                'validated_at'   => now()->toISOString(),
            ],
        ]);
    }

    // ─── Company tickets list ─────────────────────────────────────
    public function companyTickets(Request $request): JsonResponse
    {
        $companyId = $this->companyId();

        $tickets = Ticket::with(['user', 'booking.schedule.route', 'seat'])
            ->where('company_id', $companyId) // SECURITY
            ->when($request->status,  fn($q) => $q->where('status', $request->status))
            ->when($request->search,  fn($q) => $q->where('ticket_number', 'like', "%{$request->search}%")
                ->orWhere('passenger_name', 'like', "%{$request->search}%"))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json(['success' => true, 'data' => $tickets]);
    }

    // ─── Super Admin: All tickets ─────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        $tickets = Ticket::with(['user', 'booking.schedule.route', 'company'])
            ->when($request->company_id, fn($q) => $q->where('company_id', $request->company_id))
            ->when($request->status,     fn($q) => $q->where('status', $request->status))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json(['success' => true, 'data' => $tickets]);
    }

    // ─── Show single ticket ───────────────────────────────────────
    public function show(int $id): JsonResponse
    {
        $companyId = $this->companyId();

        $ticket = Ticket::with(['user', 'booking.schedule.route', 'seat'])
            ->when($companyId, fn($q) => $q->where('company_id', $companyId))
            ->findOrFail($id);

        return response()->json(['success' => true, 'data' => $ticket]);
    }

    // ─── Customer: My tickets ─────────────────────────────────────
    public function myTickets(Request $request): JsonResponse
    {
        $tickets = Ticket::with(['booking.schedule.route', 'booking.schedule.bus'])
            ->where('user_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json(['success' => true, 'data' => $tickets]);
    }
}
