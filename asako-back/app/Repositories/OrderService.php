<?php

namespace App\Repositories;

use App\Models\Order;
use App\Models\Product;
use App\Repositories\OrderRepository ;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;

class OrderService
{
    protected $repository;

    public function __construct(OrderRepository $repository)
    {
        $this->repository = $repository;
    }

    public function updateOrder(array $order, int $orderId) : void {
        $total_price = 0;
        foreach ($order['products'] as $index => $product) {
            $price = $product['state'] === Order::ORDER_STATUS_CANCELLED ? 0 : $product['quantity'] * $product['unit_price'];
            $total_price += $price;
            $order['products'][$index]['total_price'] = $price;
        }
        $order['state'] = $this->defineOrderStatus($order);
        $order['total_price'] = $total_price;
        $this->repository->update($order, $orderId);
    }

    public function addOrder(array $order, int $projectId) : Order {
        $order['project_id'] = $projectId;
        $order['created_at'] = Carbon::now();
        $order['delivery_date'] = Carbon::createFromFormat('d/m/Y', $order['delivery_date'])->format('Y-m-d');
        $order['state'] = Order::ORDER_STATUS_PENDING;
        $total_price = 0;
        foreach ($order['products'] as $index => $product) {
            $total_price += $product['quantity'] * $product['unit_price'];
            $order['products'][$index]['total_price'] = $product['quantity'] * $product['unit_price'];
            $order['products'][$index]['state'] = Order::ORDER_STATUS_PENDING;
        }
        $order['total_price'] = $total_price;
        return $this->repository->create($order);
    }

    public function getFilteredOrderByProject(int $projectId, array $filters, int $per_page) : LengthAwarePaginator {
        return $this->repository->findFilteredByProject($projectId, $filters, $per_page);
    }

    public function getOrderById(int $projectId, int $orderId) : Order {
        return $this->repository->findById($orderId);
    }

    public function getOrderStatus() : array {
        return [
            Order::ORDER_STATUS_CANCELLED => 'ANNULÉ',
            Order::ORDER_STATUS_PENDING => 'EN ATTENTE',
            Order::ORDER_STATUS_PROCESSING => 'EN FABRICATION',
            Order::ORDER_STATUS_DELIVRABLE => 'LIVRABLE',
            Order::ORDER_STATUS_DELIVERED => 'LIVRÉ',
        ];
    }

    public function defineOrderStatus(array $order) : int {
        $nbProduct = count($order['products']);
        $cancelled = 0;
        $delivrable = 0;
        $delivered = 0;

        foreach ($order['products'] as $product) {
            switch ($product['state']) {
                case Order::ORDER_STATUS_CANCELLED:
                    $cancelled += 1;
                    break;
                case Order::ORDER_STATUS_DELIVRABLE:
                    $delivrable += 1;
                    break;
                case Order::ORDER_STATUS_DELIVERED:
                    $delivered += 1;
                    break;
                case Order::ORDER_STATUS_PROCESSING:
                    return Order::ORDER_STATUS_PROCESSING;
                default:
                    break;
            }
        }
        if ($cancelled === $nbProduct) {
            return Order::ORDER_STATUS_CANCELLED;
        } else if ($delivered === $nbProduct - $cancelled) {
            return Order::ORDER_STATUS_DELIVERED;
        } else if ($delivrable === $nbProduct - $cancelled) {
            return Order::ORDER_STATUS_DELIVRABLE;
        }
        return Order::ORDER_STATUS_PENDING;
    }
}