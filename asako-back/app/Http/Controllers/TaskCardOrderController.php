<?php

namespace App\Http\Controllers;

use App\Models\TaskCard; 
use App\Models\TaskCardOrder;
use App\Http\Requests\TaskCardOrderRequest;
use App\Http\Requests\TaskCardOrderUpdateRequest; 
use App\Http\Resources\TaskCardOrderResource;
use Illuminate\Http\JsonResponse;

class TaskCardOrderController extends Controller
{
    /**
     * Liste toutes les commandes liées à un projet donné.
     */
    public function index($projectId): JsonResponse
    {
        $query = TaskCardOrder::whereHas('taskColumn', function ($q) use ($projectId) {
            $q->where('project_id', $projectId);
        })->with(['taskColumn', 'client']);

        if (request()->has('task_column_ids')) {
            $ids = request()->input('task_column_ids');
            if (is_string($ids)) {
                $ids = explode(',', $ids);
            }

            if (!empty($ids)) {
                $query->whereIn('task_column_id', $ids);
            }
        }

        if ($search = request()->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('client_name', 'like', "%{$search}%")
                  ->orWhere('product_type', 'like', "%{$search}%")
                  ->orWhere('delivery_location', 'like', "%{$search}%");
            });
        }

        $orders = $query->paginate(request('per_page', 10));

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
        $taskCardId = $validated['task_card_id'];

        TaskCard::where('id', $taskCardId)->update([
            'is_linked_to_order' => true
        ]);

        $order = TaskCardOrder::create([
            'task_card_id'      => $taskCardId,
            'task_column_id'    => $validated['task_column_id'],
            'client_name'       => $validated['client_name'] ?? 'Non renseigné',
            'contact_number'    => 'Non renseigné',
            'delivery_date'     => null,
            'delivery_location' => 'Non renseigné',
            'product_type'      => 'Non renseigné',
            'price'             => 0,
            'is_paid'           => false,
        ]);

        return response()->json([
            'message' => 'Commande créée avec succès.',
            'data'    => new TaskCardOrderResource($order),
        ], 201);
    }
    
    /**
     * Affiche une commande spécifique liée à une carte de tâche.
     */
    public function showByTaskCardId($projectId, $taskCardId): JsonResponse 
    {
        $order = TaskCardOrder::where('task_card_id', $taskCardId)
            ->whereHas('taskColumn.project', function ($q) use ($projectId) {
                $q->where('id', $projectId);
            })
            ->with(['client', 'taskColumn']) 
            ->first();

        if (!$order) {
            return response()->json([
                'message' => 'Commande non trouvée pour cette carte.',
            ], 404);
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
     * Récupère toutes les TaskCardOrders liées à un client spécifique (ShopClient).
     */
    public function getOrdersByClient($projectId, $clientId): JsonResponse
    {
        $orders = TaskCardOrder::where('client_id', $clientId)
            ->whereHas('taskColumn', function ($q) use ($projectId) {
                $q->where('project_id', $projectId);
            })
            ->with(['client', 'taskColumn']) 
            ->orderBy('id', 'desc')
            ->get();

        if ($orders->isEmpty()) {
            return response()->json([
                'data' => [],
            ], 200);
        }

        return TaskCardOrderResource::collection($orders)
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Supprime définitivement une commande (DELETE réel, pas soft delete).
     */
    public function destroy($projectId, $taskCardId): JsonResponse
    {
        $order = TaskCardOrder::where('task_card_id', $taskCardId)->first();

        if (!$order) {
            return response()->json([
                'message' => 'Aucune commande liée à cette carte.',
            ], 404);
        }

        TaskCard::where('id', $taskCardId)->update([
            'is_linked_to_order' => false
        ]);
        $order->delete();

        return response()->json([
            'message' => 'Commande supprimée avec succès.',
        ]);
    }
}