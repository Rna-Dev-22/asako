<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashRegisterRequest;
use App\Models\CashRegister;
use App\Services\CashRegisterService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CashRegisterController extends ConnectedController
{
    protected $cashRegisterService;

    public function __construct(CashRegisterService $cashRegisterService)
    {
        $this->cashRegisterService = $cashRegisterService;
    }

    public function getCashRegisterFlowByProject(Request $request, int $projectId): JsonResponse
    {
        try {
            $filter = $request->only(['name', 'order', 'orderBy']);
            $per_page = $request->input('per_page') ?? CashRegister::CASH_REGISTER_PAGINATION;

            return response()->json($this->cashRegisterService->getCashRegisterFlowByProject($projectId, $filter, $per_page));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    public function getProjectTotalFlowById(Request $request, int $projectId): JsonResponse
    {
        try {
            return response()->json($this->cashRegisterService->getProjectTotalFlowById($projectId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    public function getAllCashRegisterByProject(int $projectId): JsonResponse
    {
        try {
            return response()->json($this->cashRegisterService->getAllByProject($projectId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    public function getCashRegisterByProject(int $projectId): JsonResponse
    {
        try {
            return response()->json($this->cashRegisterService->getByProject($projectId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage(), 500]);
        }
    }

    /**
     * saveNewCashRegister API pour ajouter une nouvelle caisse dans un projet
     *
     * @param  mixed  $request
     * @param  mixed  $projectId
     */
    public function saveNewCashRegister(CashRegisterRequest $request, int $projectId): JsonResponse
    {
        try {
            $data = $request->validated();
            $data['created_by'] = auth()->id();
            $cashRegister = $this->cashRegisterService->saveNewCashRegister($data, $projectId);

            return response()->json($cashRegister);
        } catch (QueryException $e) {
            if ($e->errorInfo[1] == 1062) {
                return response()->json([
                    'message' => 'Données Incohérents',
                    'errors' => ['name' => ['Une caisse du même nom a déjà été crée']],
                ], 422);
            }

            return $this->responseWithErrorAndDefaultMessage($e);
        } catch (\Exception $e) {
            return responseWithErrorAndDefaultMessage($e);
        }
    }

    /**
     * updateCashRegister API pour mettre à jour une caisse dans un projet
     *
     * @param  mixed  $request
     * @param  mixed  $projectId
     * @param  mixed  $cashRegisterId
     */
    public function updateCashRegister(CashRegisterRequest $request, int $projectId, int $cashRegisterId): JsonResponse
    {
        try {
            $data = $request->validated();
            $this->cashRegisterService->updateCashRegister($data, $cashRegisterId);

            return response()->json($data);
        } catch (\Exception $e) {
            return responseWithErrorAndDefaultMessage($e);
        }
    }

    public function deleteCashRegister(int $projectId, int $cashRegisterId): JsonResponse
    {
        try {
            $this->cashRegisterService->deleteCashRegister($cashRegisterId);

            return response()->json(['message' => 'Caisse supprimée avec succès']);
        } catch (\Exception $e) {
            return responseWithErrorAndDefaultMessage($e);
        }
    }
}
