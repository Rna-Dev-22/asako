<?php

namespace App\Repositories;

use App\Models\TaskCard;
use App\Models\TaskCardOrder;

class TaskCardOrderRepository
{
    /**
     * Récupère toutes les commandes d'un projet avec filtres
     */
    public function getOrdersByProject($projectId, $filters = [])
    {
        $query = TaskCardOrder::whereHas('taskColumn', function ($q) use ($projectId) {
            $q->where('project_id', $projectId);
        })->with(['taskColumn', 'client']);

        if (!empty($filters['task_column_ids'])) {
            $ids = is_string($filters['task_column_ids'])
                ? explode(',', $filters['task_column_ids'])
                : $filters['task_column_ids'];

            $query->whereIn('task_column_id', $ids);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $idSearch = null;
            if (preg_match('/^CMD-(\d+)$/i', $search, $matches)) {
                $idSearch = $matches[1];
            }

            $query->where(function ($q) use ($search, $idSearch) {
                $q->where('client_name', 'like', "%{$search}%")
                  ->orWhere('product_type', 'like', "%{$search}%")
                  ->orWhere('delivery_location', 'like', "%{$search}%")
                  ->orWhere('price', 'like', "%{$search}%")
                  ->orWhere('quantite', 'like', "%{$search}%");

                if ($idSearch) {
                    $q->orWhere('id', $idSearch);
                }
                
                $q->orWhereHas('taskCard', function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%");
                })

                ->orWhereHas('taskColumn', function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%");
                });
            });
        }

        return $query->paginate($filters['per_page'] ?? 10);
    }

    /**
     * Récupère une commande via l'ID de la carte (task_card_id)
     */
    public function getOrderByTaskCard($projectId, $taskCardId)
    {
        return TaskCardOrder::where('task_card_id', $taskCardId)
            ->whereHas('taskColumn.project', function ($q) use ($projectId) {
                $q->where('id', $projectId);
            })
            ->with(['client', 'taskColumn'])
            ->first();
    }

    /**
     * Récupère toutes les commandes d’un client spécifique.
     */
    public function getOrdersByClient($projectId, $clientId)
    {
        return TaskCardOrder::where('client_id', $clientId)
            ->where(function ($q) use ($projectId) {
                $q->where('project_id', $projectId)
                ->orWhereHas('taskColumn', function ($q2) use ($projectId) {
                    $q2->where('project_id', $projectId);
                });
            })
            ->with(['client', 'taskColumn'])
            ->orderBy('id', 'desc')
            ->get();
    }

    /**
     * Crée une nouvelle commande.
     */
    public function createOrder($validated)
    {
        $taskCardId = $validated['task_card_id'];

        TaskCard::where('id', $taskCardId)->update(['is_linked_to_order' => true]);

        return TaskCardOrder::create([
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
    }

    /**
     * Supprime une commande liée à une carte spécifique.
     */
    public function deleteOrderByTaskCard($taskCardId)
    {
        $order = TaskCardOrder::where('task_card_id', $taskCardId)->first();

        if ($order) {
            TaskCard::where('id', $taskCardId)->update(['is_linked_to_order' => false]);
            $order->delete();
        }

        return $order;
    }
}
