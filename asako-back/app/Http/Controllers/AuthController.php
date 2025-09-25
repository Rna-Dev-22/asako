<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\ResetPasswordRequest;
use App\Services\UserService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{

    protected $userService;
    /**
     * Create a new AuthController instance.
     *
     * @return void
     */
    public function __construct(UserService $userService)
    {
        $this->middleware('auth:api', ['except' => ['login', 'register', 'resetPassword']]);
        $this->userService = $userService;
    }

    public function resetPassword(ResetPasswordRequest $request) : JsonResponse {
        try {
            $data = $request->validated();
            $token = $this->userService->resetPassword($data['token'], $data['password']);
            return $this->respondWithToken($token);
        } catch (Exception $e) {
            return responseWithErrorAndDefaultMessage($e);
        }
    }










        public function forgotPassword(Request $request)
    {

        return response()->json([
            'message' => 'Un email de réinitialisation a été envoyé.'
        ]);
    }
    
































    /**
     * getProfil API pour récupèrer le profil de l'utilisateur dans un projet
     *
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function getProfil($projectId) : JsonResponse {
        try {
            $userId = auth()->id();
            $profils = $this->userService->getUserProfilInProject($userId, $projectId);
            return response()->json($profils);
        } catch (Exception $e) {
            return responseWithErrorAndDefaultMessage($e);
        }
    }

    public function register(RegisterRequest $request) : JsonResponse
    {
        try {
            $data = $request->validated();
            $this->userService->register($data);
            return response()->json(["Utilisateur Sauvegardé"], 200);
        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
        return response()->json(["ERROR"], 401);
    }

    /**
     * Get a JWT via given credentials.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function login() : JsonResponse
    {
        $credentials = request(['mail', 'password']);
        if (! $token = auth()->attempt($credentials)) {
            return response()->json(['error' => 'Information de connection erronée'], 401);
        }
        return $this->respondWithToken($token);
    }

    /**
     * Get the authenticated User.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function me() : JsonResponse
    {
        return response()->json(auth()->user());
    }

    /**
     * Log the user out (Invalidate the token).
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function logout() : JsonResponse
    {
        auth()->logout();

        return response()->json(['message' => 'Successfully logged out']);
    }

    /**
     * Refresh a token.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function refresh()
    {
        return $this->respondWithToken(auth()->refresh());
    }

    /**
     * Get the token array structure.
     *
     * @param  string $token
     *
     * @return \Illuminate\Http\JsonResponse
     */
    protected function respondWithToken($token)
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth()->factory()->getTTL() * 360,
        ]);
    }
}
