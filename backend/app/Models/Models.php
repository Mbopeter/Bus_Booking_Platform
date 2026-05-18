<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * ================================================================
 *  Company Model
 *  All company data is strictly isolated via company_id
 * ================================================================
 */
class Company extends Model
{
    protected $fillable = [
        'name', 'slug', 'logo', 'description',
        'email', 'phone', 'address', 'status',
    ];

    public function users(): HasMany    { return $this->hasMany(User::class); }
    public function buses(): HasMany    { return $this->hasMany(Bus::class); }
    public function routes(): HasMany   { return $this->hasMany(Route::class); }
    public function drivers(): HasMany  { return $this->hasMany(Driver::class); }
    public function schedules(): HasMany{ return $this->hasMany(Schedule::class); }
    public function bookings(): HasMany { return $this->hasMany(Booking::class); }
    public function tickets(): HasMany  { return $this->hasMany(Ticket::class); }
    public function payments(): HasMany { return $this->hasMany(Payment::class); }
}

// ────────────────────────────────────────────────────────────────
class User extends \Illuminate\Foundation\Auth\User
{
    use \Tymon\JWTAuth\Contracts\JWTSubject;

    protected $fillable = [
        'name', 'email', 'phone', 'password', 'role_id',
        'company_id', 'avatar', 'is_active', 'refresh_token',
        'last_login_at', 'last_login_ip', 'email_verified_at',
    ];

    protected $hidden = ['password', 'remember_token', 'refresh_token'];
    protected $casts  = ['email_verified_at' => 'datetime', 'last_login_at' => 'datetime'];

    public function getJWTIdentifier(): mixed { return $this->getKey(); }
    public function getJWTCustomClaims(): array { return ['role' => $this->role->name ?? 'customer']; }

    public function role(): BelongsTo    { return $this->belongsTo(Role::class); }
    public function company(): BelongsTo { return $this->belongsTo(Company::class); }
    public function bookings(): HasMany  { return $this->hasMany(Booking::class); }
    public function tickets(): HasMany   { return $this->hasMany(Ticket::class); }
}

// ────────────────────────────────────────────────────────────────
class Role extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'display_name', 'description'];
}

// ────────────────────────────────────────────────────────────────
class Bus extends Model
{
    protected $fillable = [
        'company_id', 'name', 'registration_number', 'type',
        'capacity', 'amenities', 'image', 'is_active',
    ];
    protected $casts = ['amenities' => 'array'];

    public function company(): BelongsTo  { return $this->belongsTo(Company::class); }
    public function schedules(): HasMany  { return $this->hasMany(Schedule::class); }
    public function seats(): HasMany      { return $this->hasMany(Seat::class); }
}

// ────────────────────────────────────────────────────────────────
class Driver extends Model
{
    protected $fillable = [
        'company_id', 'name', 'email', 'phone', 'license_number',
        'license_expiry', 'avatar', 'rating', 'total_trips', 'is_active',
    ];
    protected $casts = ['license_expiry' => 'date'];

    public function company(): BelongsTo  { return $this->belongsTo(Company::class); }
    public function schedules(): HasMany  { return $this->hasMany(Schedule::class); }
}

// ────────────────────────────────────────────────────────────────
class Route extends Model
{
    protected $fillable = [
        'company_id', 'origin', 'destination', 'distance_km',
        'estimated_duration', 'base_price', 'is_active',
    ];

    public function company(): BelongsTo   { return $this->belongsTo(Company::class); }
    public function schedules(): HasMany   { return $this->hasMany(Schedule::class); }
}

// ────────────────────────────────────────────────────────────────
class Schedule extends Model
{
    protected $fillable = [
        'company_id', 'route_id', 'bus_id', 'driver_id', 'date',
        'departure_time', 'arrival_time', 'price', 'available_seats', 'status',
    ];
    protected $casts = ['date' => 'date'];

    public function company(): BelongsTo { return $this->belongsTo(Company::class); }
    public function route(): BelongsTo   { return $this->belongsTo(Route::class); }
    public function bus(): BelongsTo     { return $this->belongsTo(Bus::class); }
    public function driver(): BelongsTo  { return $this->belongsTo(Driver::class); }
    public function seats(): HasMany     { return $this->hasMany(Seat::class); }
    public function bookings(): HasMany  { return $this->hasMany(Booking::class); }
}

// ────────────────────────────────────────────────────────────────
class Seat extends Model
{
    protected $fillable = [
        'bus_id', 'schedule_id', 'company_id', 'seat_number',
        'type', 'price_modifier', 'status', 'reserved_at', 'reserved_until',
    ];
    protected $casts = ['reserved_at' => 'datetime', 'reserved_until' => 'datetime'];

    public function bus(): BelongsTo      { return $this->belongsTo(Bus::class); }
    public function schedule(): BelongsTo { return $this->belongsTo(Schedule::class); }
    public function company(): BelongsTo  { return $this->belongsTo(Company::class); }
}

// ────────────────────────────────────────────────────────────────
class Booking extends Model
{
    protected $fillable = [
        'booking_reference', 'company_id', 'user_id', 'schedule_id',
        'total_amount', 'status', 'payment_status', 'payment_method',
        'notes', 'cancelled_at', 'cancellation_reason',
    ];
    protected $casts = ['cancelled_at' => 'datetime', 'total_amount' => 'decimal:2'];

    public function company(): BelongsTo    { return $this->belongsTo(Company::class); }
    public function user(): BelongsTo       { return $this->belongsTo(User::class); }
    public function schedule(): BelongsTo   { return $this->belongsTo(Schedule::class); }
    public function tickets(): HasMany      { return $this->hasMany(Ticket::class); }
    public function payment(): \Illuminate\Database\Eloquent\Relations\HasOne
                                            { return $this->hasOne(Payment::class); }
    public function bookingSeats(): HasMany { return $this->hasMany(BookingSeat::class); }
    public function seats(): \Illuminate\Database\Eloquent\Relations\BelongsToMany {
        return $this->belongsToMany(Seat::class, 'booking_seats');
    }
}

// ────────────────────────────────────────────────────────────────
class BookingSeat extends Model
{
    public $timestamps = false;
    protected $fillable = ['booking_id', 'seat_id', 'company_id'];

    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
    public function seat(): BelongsTo    { return $this->belongsTo(Seat::class); }
}

// ────────────────────────────────────────────────────────────────
class Ticket extends Model
{
    protected $fillable = [
        'ticket_number', 'booking_id', 'company_id', 'user_id', 'seat_id',
        'passenger_name', 'seat_number', 'qr_code', 'qr_token',
        'status', 'scanned_at', 'scanned_by',
    ];
    protected $casts = ['scanned_at' => 'datetime'];
    protected $hidden = ['qr_token']; // never expose raw token

    public function booking(): BelongsTo  { return $this->belongsTo(Booking::class); }
    public function company(): BelongsTo  { return $this->belongsTo(Company::class); }
    public function user(): BelongsTo     { return $this->belongsTo(User::class); }
    public function seat(): BelongsTo     { return $this->belongsTo(Seat::class); }
}

// ────────────────────────────────────────────────────────────────
class Payment extends Model
{
    protected $fillable = [
        'booking_id', 'company_id', 'user_id', 'amount', 'currency',
        'method', 'status', 'transaction_id', 'gateway_response',
        'paid_at', 'refunded_at',
    ];
    protected $casts = [
        'gateway_response' => 'array',
        'paid_at'          => 'datetime',
        'refunded_at'      => 'datetime',
        'amount'           => 'decimal:2',
    ];
    protected $hidden = ['gateway_response'];

    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
    public function company(): BelongsTo { return $this->belongsTo(Company::class); }
    public function user(): BelongsTo    { return $this->belongsTo(User::class); }
}

// ────────────────────────────────────────────────────────────────
class Notification extends Model
{
    public $timestamps = false;
    const CREATED_AT = 'created_at';
    const UPDATED_AT = null;

    protected $fillable = ['title', 'message', 'type', 'company_id', 'user_id', 'is_read', 'sent_by'];

    public function company(): BelongsTo { return $this->belongsTo(Company::class); }
    public function user(): BelongsTo    { return $this->belongsTo(User::class); }
}

// ────────────────────────────────────────────────────────────────
class AuditLog extends Model
{
    public $timestamps = false;
    const CREATED_AT = 'created_at';
    const UPDATED_AT = null;

    protected $fillable = [
        'user_id', 'company_id', 'action', 'entity_type',
        'entity_id', 'old_values', 'new_values', 'ip_address', 'user_agent',
    ];
    protected $casts = ['old_values' => 'array', 'new_values' => 'array', 'created_at' => 'datetime'];

    public function user(): BelongsTo    { return $this->belongsTo(User::class); }
    public function company(): BelongsTo { return $this->belongsTo(Company::class); }
}
