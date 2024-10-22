<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderFilterRequest;
use App\Http\Requests\OrderRequest;
use App\Http\Requests\UpdateOrderRequest;
use App\Repositories\OrderService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends ConnectedController
{
    
    protected $orderService;

    public function __construct(OrderService $orderService)
    {
        parent::__construct();
        $this->middleware('auth:api', ['except' => ['getOrderStatus']]);
        $this->orderService = $orderService;
    }

    public function updateOrder(UpdateOrderRequest $request, int $projectId, int $orderId) : JsonResponse {
        try {
            $data = $request->validated();
            $this->orderService->updateOrder($data, $orderId);
            return response()->json();
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getFilteredOrderByProject(OrderFilterRequest $request, int $projectId) : JsonResponse {
        try {
            $filters = $request->validated();
            $data = $this->orderService->getFilteredOrderByProject($projectId, $filters, $filters['per_page']);
            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getOrderStatus () : JsonResponse {
        try {
            $data = $this->orderService->getOrderStatus();
            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function addOrder (OrderRequest $request, int $projectId) : JsonResponse {
        try {
            $data = $request->validated();
            $order = $this->orderService->addOrder($data, $projectId);
            return response()->json($order);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function getOrderById(int $projectId, int $orderId) : JsonResponse {
        try {
            $data = $this->orderService->getOrderById($projectId, $orderId);
            return response()->json($data);
        } catch (\Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}
