<?php

namespace App\Http\Controllers;

use App\Services\RoleService;
use Illuminate\Http\JsonResponse;

class RoleController extends ConnectedController
{
    protected $roleService;

    public function __construct(RoleService $roleService) {
        $this->roleService = $roleService;
    }
    
    /**
     * getAllRole API pour récupérer les postes
     *
     * @return JsonResponse
     */
    public function getAllRole() : JsonResponse {
        try {
            return response()->json($this->roleService->getAllRole());
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }
}
