<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;

class AuthController extends Controller
{
    // ─── Register (Customer only) ─────────────────────────────────
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:150',
            'email'    => 'required|email|unique:users,email',
            'phone'    => 'required|string|max:30',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors'  => $validator->errors(),
            ], 422);
        }

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'phone'    => $request->phone,
            'password' => Hash::make($request->password),
            'role_id'  => 3, // customer
        ]);

        // Send verification email (queued)
        // Mail::to($user->email)->send(new VerifyEmail($user));

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'success' => true,
            'message' => 'Registration successful. Please verify your email.',
            'token'   => $token,
            'user'    => $this->formatUser($user),
        ], 201);
    }

    // ─── Login ────────────────────────────────────────────────────
    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors'  => $validator->errors(),
            ], 422);
        }

        $credentials = $request->only('email', 'password');

        // Check if user exists and is active
        $user = User::where('email', $credentials['email'])->with('role', 'company')->first();

        if (!$user) {
            $this->logFailedLogin($request, $credentials['email']);
            return response()->json(['success' => false, 'message' => 'Invalid credentials.'], 401);
        }

        if (!$user->is_active) {
            return response()->json(['success' => false, 'message' => 'Your account has been deactivated. Contact support.'], 403);
        }

        try {
            if (!$token = JWTAuth::attempt($credentials)) {
                $this->logFailedLogin($request, $credentials['email']);
                return response()->json(['success' => false, 'message' => 'Invalid credentials.'], 401);
            }
        } catch (JWTException $e) {
            return response()->json(['success' => false, 'message' => 'Could not create token.'], 500);
        }

        // Update last login info
        $user->update([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ]);

        // Audit log
        AuditLog::create([
            'user_id'     => $user->id,
            'company_id'  => $user->company_id,
            'action'      => 'LOGIN',
            'entity_type' => 'Auth',
            'ip_address'  => $request->ip(),
            'user_agent'  => $request->userAgent(),
        ]);

        return response()->json([
            'success' => true,
            'token'   => $token,
            'user'    => $this->formatUser($user),
        ]);
    }

    // ─── Get Authenticated User ───────────────────────────────────
    public function me(): JsonResponse
    {
        $user = auth()->user()->load('role', 'company');
        return response()->json([
            'success' => true,
            'user'    => $this->formatUser($user),
        ]);
    }

    // ─── Refresh Token ────────────────────────────────────────────
    public function refresh(): JsonResponse
    {
        try {
            $token = JWTAuth::refresh(JWTAuth::getToken());
            return response()->json(['success' => true, 'token' => $token]);
        } catch (JWTException $e) {
            return response()->json(['success' => false, 'message' => 'Token refresh failed.'], 401);
        }
    }

    // ─── Logout ───────────────────────────────────────────────────
    public function logout(Request $request): JsonResponse
    {
        AuditLog::create([
            'user_id'     => auth()->id(),
            'company_id'  => auth()->user()->company_id,
            'action'      => 'LOGOUT',
            'entity_type' => 'Auth',
            'ip_address'  => $request->ip(),
            'user_agent'  => $request->userAgent(),
        ]);

        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json(['success' => true, 'message' => 'Logged out successfully.']);
    }

    // ─── Update Profile ───────────────────────────────────────────
    public function updateProfile(Request $request): JsonResponse
    {
        $user = auth()->user();

        $validator = Validator::make($request->all(), [
            'name'  => 'sometimes|string|max:150',
            'phone' => 'sometimes|string|max:30',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $user->update($request->only('name', 'phone'));

        return response()->json([
            'success' => true,
            'user'    => $this->formatUser($user->fresh()->load('role', 'company')),
        ]);
    }

    // ─── Change Password ──────────────────────────────────────────
    public function changePassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'password'         => 'required|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['success' => false, 'message' => 'Current password is incorrect.'], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        return response()->json(['success' => true, 'message' => 'Password changed successfully.']);
    }

    // ─── Forgot Password ──────────────────────────────────────────
    public function forgotPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        // Generate reset token and send email
        $token = Str::random(64);
        \DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->email],
            ['token' => Hash::make($token), 'created_at' => now()]
        );

        // Mail::to($request->email)->send(new ResetPasswordEmail($token));

        return response()->json([
            'success' => true,
            'message' => 'Password reset link sent to your email.',
        ]);
    }

    // ─── Reset Password ───────────────────────────────────────────
    public function resetPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email|exists:users,email',
            'token'    => 'required|string',
            'password' => 'required|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $reset = \DB::table('password_reset_tokens')->where('email', $request->email)->first();

        if (!$reset || !Hash::check($request->token, $reset->token)) {
            return response()->json(['success' => false, 'message' => 'Invalid or expired reset token.'], 422);
        }

        User::where('email', $request->email)->update([
            'password' => Hash::make($request->password),
        ]);

        \DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['success' => true, 'message' => 'Password reset successfully.']);
    }

    // ─── Helpers ──────────────────────────────────────────────────
    private function formatUser($user): array
    {
        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'phone'      => $user->phone,
            'role'       => $user->role->name ?? 'customer',
            'company_id' => $user->company_id,
            'company'    => $user->company ? [
                'id'   => $user->company->id,
                'name' => $user->company->name,
                'logo' => $user->company->logo,
            ] : null,
            'avatar'     => $user->avatar,
            'is_active'  => $user->is_active,
        ];
    }

    private function logFailedLogin(Request $request, string $email): void
    {
        AuditLog::create([
            'user_id'     => null,
            'action'      => 'FAILED_LOGIN_ATTEMPT',
            'entity_type' => 'Auth',
            'new_values'  => ['email' => $email],
            'ip_address'  => $request->ip(),
            'user_agent'  => $request->userAgent(),
        ]);
    }
}
