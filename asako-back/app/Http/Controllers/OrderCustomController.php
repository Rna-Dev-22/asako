<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\OrderCustomRepository;
use App\Services\NotificationService;
use App\Models\User;
use App\Models\Role;

class OrderCustomController extends Controller
{
    protected $orderRepository;
    protected $notificationService;

    public function __construct(OrderCustomRepository $orderRepository, NotificationService $notificationService)
    {
        $this->orderRepository = $orderRepository;
        $this->notificationService = $notificationService;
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

        if (!empty($validated['project_id'])) {
            $amount = ($validated['price'] ?? 0) * ($validated['quantite'] ?? 1);
            $this->notifyProjectAdmins(
                (int) $validated['project_id'],
                $validated['client_name'] ?? 'Un client',
                1,
                $amount
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Commande créée avec succès.',
        ]);
    }

    public function storeBulk(Request $request, $projectId)
    {
        $validated = $request->validate([
            'orders' => 'required|array|min:1',
            'orders.*.client_name' => 'required|string|max:100',
            'orders.*.contact_number' => 'nullable|string|max:50',
            'orders.*.delivery_date' => 'nullable|date',
            'orders.*.delivery_location' => 'nullable|string|max:150',
            'orders.*.product_type' => 'nullable|string|max:100',
            'orders.*.price' => 'nullable|numeric',
            'orders.*.quantite' => 'nullable|integer',
            'orders.*.is_paid' => 'boolean',
            'orders.*.client_id' => 'nullable|exists:shop_clients,id',
            'orders.*.customer_id' => 'nullable|exists:users,id',
            'orders.*.product_item_id' => 'nullable|exists:product_items,id',
        ]);

        $orders = $validated['orders'];
        $totalAmount = 0;
        $clientName = $orders[0]['client_name'] ?? 'Un client';

        foreach ($orders as $orderData) {
            $orderData['project_id'] = (int) $projectId;
            $this->orderRepository->createOrder($orderData);
            $totalAmount += ($orderData['price'] ?? 0) * ($orderData['quantite'] ?? 1);
        }

        try {
            $this->notifyProjectAdmins((int) $projectId, $clientName, count($orders), $totalAmount);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Échec notification admin (commande créée malgré tout) : ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Commande créée avec succès.',
        ]);
    }

    protected function notifyProjectAdmins(int $projectId, string $clientName, int $itemCount, float $totalAmount): void
    {
        $admins = User::whereHas('roles', function ($q) use ($projectId) {
            $q->where('roles.id', Role::PROJECT_ADMIN_ROLE)
              ->where('project_user_roles.project_id', $projectId)
              ->whereNull('project_user_roles.deleted_at');
        })->get();

        $title = 'Nouvelle commande';
        $body = sprintf(
            '%s vient de passer commande (%d produit%s) pour %s Ar au total.',
            $clientName,
            $itemCount,
            $itemCount > 1 ? 's' : '',
            number_format($totalAmount, 0, ',', ' ')
        );

        foreach ($admins as $admin) {
            $this->notificationService->addNotification(
                ['title' => $title, 'body' => $body],
                $admin->id,
                $projectId
            );
        }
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