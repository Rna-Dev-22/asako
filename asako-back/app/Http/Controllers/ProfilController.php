<?php

namespace App\Http\Controllers;

use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Http\Controllers\ConnectedController;

class ProfilController extends ConnectedController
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
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function updateProfil(Request $request, int $id) : JsonResponse {
        
        $data = $request->all();
        $profilid = (int) $id;
        $projectId = (int) $id;
        $this->profilService->updateProfil($profilid,$projectId, $data);
        return response()->json(["Profil mis à jour avec succès"], 200);        
    }
    
}
