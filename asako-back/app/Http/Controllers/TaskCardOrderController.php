<?php

namespace App\Http\Controllers;

use App\Http\Requests\TaskCardOrderRequest;
use App\Http\Requests\TaskCardOrderUpdateRequest;
use App\Http\Resources\TaskCardOrderResource;
use App\Repositories\TaskCardOrderRepository;
use App\Models\TaskCardOrder;
use Illuminate\Http\JsonResponse;

class TaskCardOrderController extends Controller
{
    protected TaskCardOrderRepository $taskCardOrderRepository;

    public function __construct(TaskCardOrderRepository $taskCardOrderRepository)
    {
        $this->taskCardOrderRepository = $taskCardOrderRepository;
    }

    /**
     * Liste toutes les commandes liées à un projet donné.
     */
    public function index($projectId): JsonResponse
    {
        $filters = [
            'task_column_ids' => request()->input('task_column_ids'),
            'search'          => request()->input('search'),
            'per_page'        => request()->input('per_page', 10),
            'page'            => request()->input('page', 1),
            'payment_status'  => request()->input('payment_status', 'all'),
        ];

        $orders = $this->taskCardOrderRepository->getOrdersByProject($projectId, $filters);

        return TaskCardOrderResource::collection($orders)
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Crée une nouvelle commande liée à une carte.
     */
    public function store(TaskCardOrderRequest $request, $projectId): JsonResponse
    {
        $validated = $request->validated();
        $order = $this->taskCardOrderRepository->createOrder($validated);

        return response()->json([
            'message' => 'Commande créée avec succès.',
            'data'    => new TaskCardOrderResource($order),
        ], 201);
    }

    /**
     * Affiche une commande spécifique liée à une carte.
     */
    public function showByTaskCardId($projectId, $taskCardId): JsonResponse
    {
        $order = $this->taskCardOrderRepository->getOrderByTaskCard($projectId, $taskCardId);

        if (!$order) {
            return response()->json(['message' => 'Commande non trouvée pour cette carte.'], 404);
        }

        return (new TaskCardOrderResource($order))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Met à jour les détails d'une commande spécifique.
     */
    public function update(TaskCardOrderUpdateRequest $request, $projectId, TaskCardOrder $taskCardOrder): JsonResponse
    {
        $validated = $request->validated();
        $taskCardOrder->update($validated);

        return response()->json([
            'message' => 'Commande mise à jour avec succès.',
            'data'    => new TaskCardOrderResource($taskCardOrder->fresh()),
        ], 200);
    }

    /**
     * Récupère toutes les commandes liées à un client spécifique.
     */
    public function getOrdersByClient($projectId, $clientId): JsonResponse
    {
        $orders = $this->taskCardOrderRepository->getOrdersByClient($projectId, $clientId);

        return TaskCardOrderResource::collection($orders)
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Supprime définitivement une commande.
     */
    public function destroy($projectId, $taskCardId): JsonResponse
    {
        $deleted = $this->taskCardOrderRepository->deleteOrderByTaskCard($taskCardId);

        if (!$deleted) {
            return response()->json(['message' => 'Aucune commande liée à cette carte.'], 404);
        }

        return response()->json(['message' => 'Commande supprimée avec succès.']);
    }
}
