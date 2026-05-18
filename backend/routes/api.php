<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\BusController;
use App\Http\Controllers\Api\RouteController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\SeatController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\DriverController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AnalyticsController;

/*
|--------------------------------------------------------------------------
| BusConnect API Routes
|--------------------------------------------------------------------------
|
| All routes are prefixed with /api (set in bootstrap/app.php)
|
| Auth levels:
|   - auth:api        → Any authenticated user
|   - role:super_admin → Super Admin only
|   - role:semi_admin  → Semi Admin only (with company scope)
|   - company.access   → verifyCompanyAccess middleware
|
*/

// ─── Public Routes ───────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('register',        [AuthController::class, 'register']);
    Route::post('login',           [AuthController::class, 'login']);
    Route::post('refresh',         [AuthController::class, 'refresh']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password',  [AuthController::class, 'resetPassword']);
});

// Public schedule/route search (for mobile app)
Route::get('schedules/search',   [ScheduleController::class, 'search']);
Route::get('routes/all',         [RouteController::class, 'publicList']);

// ─── Authenticated Routes ─────────────────────────────────────────
Route::middleware('auth:api')->group(function () {

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('logout',  [AuthController::class, 'logout']);
        Route::get('me',       [AuthController::class, 'me']);
        Route::put('profile',  [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'changePassword']);
    });

    // ─── Customer Routes ──────────────────────────────────────────
    Route::middleware('role:customer')->prefix('customer')->group(function () {
        Route::get('bookings',             [BookingController::class, 'myBookings']);
        Route::post('bookings',            [BookingController::class, 'store']);
        Route::get('bookings/{id}',        [BookingController::class, 'show']);
        Route::post('bookings/{id}/cancel',[BookingController::class, 'cancel']);
        Route::get('tickets',              [TicketController::class, 'myTickets']);
        Route::get('tickets/{id}',         [TicketController::class, 'show']);
        Route::post('payments/{bookingId}',[PaymentController::class, 'processPayment']);
        Route::get('notifications',        [NotificationController::class, 'myNotifications']);
    });

    // ─── Super Admin Routes ───────────────────────────────────────
    Route::middleware('role:super_admin')->prefix('admin')->group(function () {

        // Companies
        Route::apiResource('companies', CompanyController::class);
        Route::post('companies/{id}/suspend',  [CompanyController::class, 'suspend']);
        Route::post('companies/{id}/activate', [CompanyController::class, 'activate']);

        // All Users & Admins
        Route::apiResource('users', UserController::class);
        Route::post('users/{id}/toggle-status', [UserController::class, 'toggleStatus']);

        // Platform Analytics
        Route::get('analytics/platform',    [AnalyticsController::class, 'platform']);
        Route::get('analytics/revenue',     [AnalyticsController::class, 'revenue']);
        Route::get('analytics/bookings',    [AnalyticsController::class, 'bookings']);

        // Audit Logs
        Route::get('audit-logs',            [AuditLogController::class, 'index']);
        Route::get('audit-logs/{id}',       [AuditLogController::class, 'show']);

        // Global overrides
        Route::get('bookings',              [BookingController::class, 'index']);
        Route::put('bookings/{id}/status',  [BookingController::class, 'updateStatus']);
        Route::get('tickets',              [TicketController::class, 'index']);
        Route::get('payments',             [PaymentController::class, 'index']);

        // Platform notifications
        Route::post('notifications/broadcast', [NotificationController::class, 'broadcast']);

        // Settings
        Route::get('settings',             [\App\Http\Controllers\Api\SettingsController::class, 'index']);
        Route::put('settings',             [\App\Http\Controllers\Api\SettingsController::class, 'update']);
    });

    // ─── Semi Admin Routes (Company Scoped) ───────────────────────
    Route::middleware(['role:semi_admin', 'company.access'])->prefix('company')->group(function () {

        // Dashboard analytics for own company
        Route::get('analytics',           [AnalyticsController::class, 'company']);

        // Buses (own company only)
        Route::apiResource('buses', BusController::class);
        Route::post('buses/{id}/toggle', [BusController::class, 'toggle']);

        // Drivers
        Route::apiResource('drivers', DriverController::class);

        // Routes
        Route::apiResource('routes', RouteController::class);

        // Schedules
        Route::apiResource('schedules', ScheduleController::class);
        Route::post('schedules/{id}/cancel', [ScheduleController::class, 'cancel']);

        // Seats
        Route::get('schedules/{scheduleId}/seats', [SeatController::class, 'index']);
        Route::put('seats/{id}/block',            [SeatController::class, 'block']);
        Route::put('seats/{id}/unblock',          [SeatController::class, 'unblock']);

        // Bookings (own company)
        Route::get('bookings',            [BookingController::class, 'companyBookings']);
        Route::get('bookings/{id}',       [BookingController::class, 'show']);
        Route::put('bookings/{id}/status',[BookingController::class, 'updateStatus']);

        // Tickets & QR
        Route::get('tickets',                   [TicketController::class, 'companyTickets']);
        Route::post('tickets/{id}/validate-qr', [TicketController::class, 'validateQR']);
        Route::get('tickets/{id}/download',     [TicketController::class, 'downloadPDF']);

        // Passengers
        Route::get('passengers',          [UserController::class, 'companyPassengers']);

        // Payments
        Route::get('payments',            [PaymentController::class, 'companyPayments']);
        Route::get('payments/export',     [PaymentController::class, 'export']);

        // Notifications
        Route::get('notifications',       [NotificationController::class, 'companyNotifications']);
        Route::post('notifications/send', [NotificationController::class, 'sendToPassengers']);

        // Company Settings
        Route::get('settings',            [\App\Http\Controllers\Api\CompanySettingsController::class, 'show']);
        Route::put('settings',            [\App\Http\Controllers\Api\CompanySettingsController::class, 'update']);
        Route::post('settings/logo',      [\App\Http\Controllers\Api\CompanySettingsController::class, 'uploadLogo']);

        // Export
        Route::get('passengers/manifest', [UserController::class, 'exportManifest']);
    });
});
