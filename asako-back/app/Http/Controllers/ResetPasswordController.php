<?php

namespace App\Http\Controllers;

use App\Http\Requests\ResetPasswordRequest;
use App\Services\UserService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResetPasswordController extends Controller
{
    protected $userService;

    
    public function __construct(UserService $userService)
    {
        $this->middleware('auth:api', ['except' => ['login', 'register', 'resetPassword']]);
        $this->userService = $userService;
    }

    public function resetPassword(ResetPasswordRequest $request) : JsonResponse {
        try {
            $data = $request->validated();
            $this->userService->resetPassword($data['token'], $data['password']);
            return response()->json(null, 201);
        } catch (Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
