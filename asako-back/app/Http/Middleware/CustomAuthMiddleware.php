<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\UserCustom;
use Carbon\Carbon;

class CustomAuthMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->header('Authorization');

        if (!$token) {
            return response()->json(['message' => 'Token manquant'], 401);
        }

        $user = UserCustom::where('custom_token', $token)->first();

        if (!$user) {
            return response()->json(['message' => 'Token invalide'], 401);
        }

        if ($user->isTokenExpired()) {
            $user->update([
                'custom_token' => null,
                'custom_token_expires_at' => null,
            ]);

            return response()->json(['message' => 'Token expiré'], 401);
        }

        $user->update([
            'custom_token_expires_at' => Carbon::now()->addSeconds(3600),
        ]);

        $request->merge(['auth_user_custom' => $user]);

        return $next($request);
    }
}
