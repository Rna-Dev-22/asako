<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\UserCustom;
use App\Repositories\UserCustomRepository;
use Carbon\Carbon;

class CustomAuthMiddleware
{

    protected $userRepository;

    public function __construct(UserCustomRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->header('Authorization');

        if (!$token) {
            return response()->json(['message' => 'Token manquant'], 401);
        }

        $user = $this->userRepository->findByToken($token); 

        if (!$user) {
            return response()->json(['message' => 'Token invalide'], 401);
        }


        if ($user->isTokenExpired()) {
            $this->userRepository->invalidateToken($user); 
            return response()->json(['message' => 'Token expiré'], 401);
        }
        $this->userRepository->extendTokenExpiration($user);

        $request->merge(['auth_user_custom' => $user]);

        return $next($request);
    }
}

