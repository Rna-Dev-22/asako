<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashMovementRequest;
use App\Services\CashMovementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CashMovementController extends Controller
{
    protected $cashMovementService;

    public function __construct(CashMovementService $cashMovementService) {
        $this->cashMovementService = $cashMovementService;
    }
        
    /**
     * getAllCashMovementOptionByProject Récupère tous les options (fournisseurs, responsable, type de mouvement, caisse) nécessaires pour l'écriture d'un mouvement de caisse
     *
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function getAllCashMovementOptionByProject($projectId) : JsonResponse {
        try {
            $data = $this->cashMovementService->getAllCashMovementOptionByProject($projectId);
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    /**
     * getCashMovement Récupère tous les mouvements de caisse d'un project via son ID
     *
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function getCashMovement($projectId) : JsonResponse {
        try {
            $data = $this->cashMovementService->getCashMovementByProjectId($projectId);
            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
    
    /**
     * addCashMovement API pour enregistrer un nouveau mouvement de caisse
     *
     * @return JsonResponse
     */
    public function addCashMovement(CashMovementRequest $request, $projectId) : JsonResponse {
        $data = $request->validated();
        try {
            $cashMovement = $this->cashMovementService->addCashMovement($data, $projectId);
            return response()->json($cashMovement);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    
    /**
     * updateCashMovement API pour mettre à jour le mouvement de caisse
     *
     * @param  mixed $request
     * @param  mixed $cashMovementId
     * @return JsonResponse
     */
    public function updateCashMovement(CashMovementRequest $request,$projectId, $cashMovementId) : JsonResponse {
        $data = $request->validated();
        try {
            $this->cashMovementService->updateCashMovement($data, $cashMovementId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['message'=>$e->getMessage()], 500);
        }
    }
    
    /**
     * deleteCashMovement API pour supprimer un mouvement de caisse
     *
     * @param  mixed $cashMovementId
     * @return JsonResponse
     */
    public function deleteCashMovement($projectId, $cashMovementId) : JsonResponse {
        try {
            $this->cashMovementService->deleteCashMovement($cashMovementId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['message'=>$e->getMessage()], 500);
        }
    }
}
