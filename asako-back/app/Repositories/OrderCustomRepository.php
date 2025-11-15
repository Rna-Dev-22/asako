<?php

namespace App\Repositories;

use App\Models\ShopClient;
use App\Models\OrderCustom;

use Illuminate\Support\Facades\DB;

class OrderCustomRepository
{
    public function getOrdersByProject($projectId)
    {
        return OrderCustom::where('project_id', $projectId)
            ->with(['client'])
            ->orderBy('created_at', 'desc')
            ->get();return DB::table('task_card_orders')
            ->where('project_id', $projectId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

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
            'customer_id' => $data['customer_id'] ?? null, 
            'product_item_id' => $data['product_item_id'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function getOrdersByCustomId($customId)
    {
        return DB::table('task_card_orders')
            ->where('customer_id', $customId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

}
