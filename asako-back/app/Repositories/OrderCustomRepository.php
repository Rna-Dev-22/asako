<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

class OrderCustomRepository
{
    // 🔍 Récupérer toutes les commandes d’un projet
    public function getOrdersByProject($projectId)
    {
        return DB::table('task_card_orders')
            ->where('project_id', $projectId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    // ➕ Créer une nouvelle commande
    public function createOrder(array $data)
    {
        return DB::table('task_card_orders')->insert([
            'task_card_id' => $data['task_card_id'] ?? null,
            'task_column_id' => $data['task_column_id'] ?? null,
            'project_id' => $data['project_id'] ?? null,
            'client_name' => $data['client_name'] ?? 'Non renseigné',
            'contact_number' => $data['contact_number'] ?? 'Non renseigné',
            'delivery_date' => $data['delivery_date'] ?? null,
            'delivery_location' => $data['delivery_location'] ?? 'Non renseigné',
            'product_type' => $data['product_type'] ?? 'Non renseigné',
            'price' => $data['price'] ?? null,
            'quantite' => $data['quantite'] ?? null,
            'is_paid' => $data['is_paid'] ?? 0,
            'client_id' => $data['client_id'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
