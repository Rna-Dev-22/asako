<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashRegisterRequest;
use App\Services\CashRegisterService;
use Illuminate\Http\JsonResponse;

class CashRegisterController extends Controller
{
    protected $cashRegisterService;

    public function __construct(CashRegisterService $cashRegisterService)
    {
        $this->middleware('auth:api', []);
        $this->cashRegisterService = $cashRegisterService;
    }

    public function getAllCashRegisterByProject(int $projectId) : JsonResponse {
        try {
            return response()->json($this->cashRegisterService->getAllByProject($projectId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    public function getCashRegisterByProject(int $projectId) : JsonResponse {
        try {
            return response()->json($this->cashRegisterService->getByProject($projectId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }
    
    /**
     * saveNewCashRegister API pour ajouter une nouvelle caisse dans un projet 
     *
     * @param  mixed $request
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function saveNewCashRegister(CashRegisterRequest $request, int $projectId) : JsonResponse {
        try {
            $data = $request->validated();
            $data['created_by'] = auth()->id();
            $cashRegister = $this->cashRegisterService->saveNewCashRegister($data, $projectId);
            return response()->json($cashRegister);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
    
    /**
     * updateCashRegister API pour mettre à jour une caisse dans un projet
     *
     * @param  mixed $request
     * @param  mixed $projectId
     * @param  mixed $cashRegisterId
     * @return JsonResponse
     */
    public function updateCashRegister(CashRegisterRequest $request, int $projectId, int $cashRegisterId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->cashRegisterService->updateCashRegister($data, $cashRegisterId);
            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    } 

    
}
