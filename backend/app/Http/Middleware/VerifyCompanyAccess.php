<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * VerifyCompanyAccess Middleware
 *
 * SECURITY: Enforces multi-tenant isolation.
 * Semi-admin can ONLY access their own company's data.
 * Super-admin bypasses this check.
 *
 * Usage: Apply to all semi_admin routes.
 * Every query in company-scoped controllers should use:
 *   ->where('company_id', auth()->user()->company_id)
 */
class VerifyCompanyAccess
{
    public function handle(Request $request, Closure $next): mixed
    {
        $user = auth()->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        // Super Admin bypasses company isolation
        if ($user->role->name === 'super_admin') {
            return $next($request);
        }

        // Semi admin MUST have a company assigned
        if (!$user->company_id) {
            return response()->json([
                'success' => false,
                'message' => 'No company assigned to this admin account.',
            ], 403);
        }

        // Check if route has company_id param (e.g. /companies/{id})
        // and enforce that it matches the admin's own company
        if ($request->route('company_id') || $request->route('companyId')) {
            $routeCompanyId = $request->route('company_id') ?? $request->route('companyId');
            if ((int)$routeCompanyId !== (int)$user->company_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. You can only access your own company data.',
                ], 403);
            }
        }

        // Inject company_id into request so controllers can use it automatically
        $request->merge(['_company_id' => $user->company_id]);

        return $next($request);
    }
}
