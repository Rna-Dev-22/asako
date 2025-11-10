<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\OrderCustomRepository;

class OrderCustomController extends Controller
{
    protected $orderRepository;

    public function __construct(OrderCustomRepository $orderRepository)
    {
        $this->orderRepository = $orderRepository;
    }

    public function index($projectId)
    {
        $orders = $this->orderRepository->getOrdersByProject($projectId);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'project_id' => 'nullable|exists:projects,id',
            'task_card_id' => 'nullable|exists:task_cards,id',
            'task_column_id' => 'nullable|exists:task_columns,id',
            'client_name' => 'required|string|max:100',
            'contact_number' => 'nullable|string|max:50',
            'delivery_date' => 'nullable|date',
            'delivery_location' => 'nullable|string|max:150',
            'product_type' => 'nullable|string|max:100',
            'price' => 'nullable|numeric',
            'quantite' => 'nullable|integer',
            'is_paid' => 'boolean',
            'client_id' => 'nullable|exists:shop_clients,id',
            'customer_id' => 'nullable|exists:users,id',
            'product_item_id' => 'nullable|exists:product_items,id',
        ]);

        $this->orderRepository->createOrder($validated);

        return response()->json([
            'success' => true,
            'message' => 'Commande créée avec succès.',
        ]);
    }

    public function getByCustomId($customId)
    {
        $orders = $this->orderRepository->getOrdersByCustomId($customId);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

}
