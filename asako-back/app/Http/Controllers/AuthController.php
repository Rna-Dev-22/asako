<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Services\UserService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use App\Models\User;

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
        $this->middleware('auth:api', ['except' => ['login', 'register', 'resetPassword', 'refresh']]);
        $this->userService = $userService;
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

        $user = $this->userService->getUserByMail($credentials['mail']);
        if (!$user) {
            return response()->json(['error' => 'Cet email ne possède pas encore de compte'], 402);
        }
        
        if (! $token = auth()->attempt($credentials)) {
            return response()->json(['error' => 'Veuillez vérifier votre mot de passe'], 401);
        }

        if ($user->role !== User::ROLE_ADMIN) {
            return response()->json(['error' => 'Accès refusé : vous devez être administrateur'], 403);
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
