<?php

namespace App\Http\Controllers;

use App\Http\Requests\CashMovementRequest;
use App\Http\Requests\FiltreredCashMovementRequest;
use App\Services\CashMovementService;
use Exception;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response as Http;
use Throwable;

class CashMovementController extends ConnectedController
{
    protected $cashMovementService;

    public function __construct(CashMovementService $cashMovementService)
    {
        $this->cashMovementService = $cashMovementService;
    }

    public function getFilteredCashMovementByProject(FiltreredCashMovementRequest $request, $projectId): JsonResponse
    {
        try {
            $data = $request->validated();
            $cashMovementsFiltrered = $this->cashMovementService->getFilteredCashMovementByProject($data, $projectId);

            return response()->json($cashMovementsFiltrered);
        } catch (Exception $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    public function getCashMovementByCashRegister($projectId, $cashRegisterId): JsonResponse
    {
        try {
            $data = $this->cashMovementService->getCashMovementByCashRegisterId((int) $projectId, (int) $cashRegisterId);

            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    public function getCashMovementById($projectId, $cashMovementId): JsonResponse
    {
        try {
            $data = $this->cashMovementService->getCashMovementById((int) $projectId, (int) $cashMovementId);

            return response()->json($data, 200);
        } catch (ModelNotFoundException $e) {
            return $this->cashMovementNotFound();
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    public function getAllProductsByProject($projectId): JsonResponse
    {
        try {
            $products = $this->cashMovementService->getAllProductsByProject($projectId);

            return response()->json($products);
        } catch (Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    /**
     * getAllCashMovementOptionByProject Récupère tous les options (fournisseurs, responsable, type de mouvement, caisse) nécessaires pour l'écriture d'un mouvement de caisse
     *
     * @param  mixed  $projectId
     */
    public function getAllCashMovementOptionByProject($projectId): JsonResponse
    {
        try {
            $data = $this->cashMovementService->getAllCashMovementOptionByProject($projectId);

            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    /**
     * getCashMovement Récupère tous les mouvements de caisse d'un project via son ID
     *
     * @param  mixed  $projectId
     */
    public function getCashMovement($projectId): JsonResponse
    {
        try {
            $data = $this->cashMovementService->getCashMovementByProjectId($projectId);

            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    /**
     * addCashMovement API pour enregistrer un nouveau mouvement de caisse
     */
    public function addCashMovement(CashMovementRequest $request, int $projectId): JsonResponse
    {
        $data = $request->validated();
        try {
            $movement = $this->cashMovementService->addCashMovement($data, $projectId);

            return response()->json([
                'id' => data_get($movement, 'id'),
                'data' => $movement,
            ], http::HTTP_CREATED);
        } catch (Throwable $e) {
            return response()->json(['message' => $e->getMessage()]);
        }
    }

    /**
     * updateCashMovement API pour mettre à jour le mouvement de caisse
     *
     * @param  mixed  $request
     * @param  mixed  $cashMovementId
     */
    public function updateCashMovement(CashMovementRequest $request, $projectId, $cashMovementId): JsonResponse
    {
        $payload = $request->validated();
        try {
            $updated = $this->cashMovementService->updateCashMovement($payload, (int) $projectId, (int) $cashMovementId);

            return response()->json($updated);
        } catch (ModelNotFoundException $e) {
            return $this->cashMovementNotFound();
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    /**
     * deleteCashMovement API pour supprimer un mouvement de caisse
     *
     * @param  mixed  $cashMovementId
     */
    public function deleteCashMovement($projectId, $cashMovementId): JsonResponse
    {
        try {
            $this->cashMovementService->deleteCashMovement((int) $projectId, (int) $cashMovementId);

            return response()->json();
        } catch (ModelNotFoundException $e) {
            return $this->cashMovementNotFound();
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    /**
     * Mouvement inexistant ou appartenant à un autre projet : même réponse,
     * pour ne pas révéler l'existence des mouvements des autres projets.
     */
    private function cashMovementNotFound(): JsonResponse
    {
        return response()->json(['message' => 'Mouvement de caisse introuvable.'], Http::HTTP_NOT_FOUND);
    }
}
