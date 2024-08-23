<?php

namespace App\Http\Controllers;

use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfilController extends Controller
{

    protected $profilService;

    public function __construct(ProfilService $profilService)
    {
        $this->profilService = $profilService;
    }


    public function getAllProfil() : JsonResponse {
        try {
            $profils = $this->profilService->getAll();
            return response()->json($profils);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
