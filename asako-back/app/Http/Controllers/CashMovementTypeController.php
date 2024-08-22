<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashMovementTypeRequest;
use App\Services\CashMovementTypeService;
use Exception;
use Illuminate\Http\JsonResponse;

class CashMovementTypeController extends Controller
{
    
    protected $cashMovementTypeService;

    public function __construct(CashMovementTypeService $cashMovementTypeService) {
        $this->cashMovementTypeService = $cashMovementTypeService;
    }

    public function getCashMovementTypeByProject(int $projectId) : JsonResponse {
        try {
            $data = $this->cashMovementTypeService->getCashMovementTypeByProject($projectId);
            return response()->json($data);
        } catch (Exception $e) {
            return response()->json(['message'=>$e->getMessage()]);
        }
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
            $this->cashMovementTypeService->addNewCashMovementType($data, $projectId);
            return response()->json();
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
            $this->cashMovementTypeService->updateCashMovementType($data, $cashMovementTypeId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}   
