<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashMovementTypeRequest;
use App\Services\CashMovementTypeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CashMovementTypeController extends Controller
{
    
    protected $cashMovementTypeService;

    public function __contruct(CashMovementTypeService $cashMovementTypeService) {
        $this->cashMovementTypeService = $cashMovementTypeService;
    }
    
    /**
     * addNewCashMovementType Ajoute un nouveau type de mouvement de caisse
     *
     * @param  mixed $request
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function addNewCashMovementType(CashMovementTypeRequest $request, int $projectId) : JsonResponse {
        try {
            $data = $request->validated();
            return $this->cashMovementTypeService->addNewCashMovementType($data, $projectId);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

        
    /**
     * updateCashMovementType Met à jour un type de mouvement de caisse
     *
     * @param  mixed $request
     * @param  mixed $projectId
     * @param  mixed $cashMovementTypeId
     * @return JsonResponse
     */
    public function updateCashMovementType(CashMovementTypeRequest $request, int $projectId, int $cashMovementTypeId) : JsonResponse {
        try {
            $data = $request->validated();
            return $this->cashMovementTypeService->updateCashMovementType($data, $cashMovementTypeId);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}   
