<?php

namespace App\Repositories;

use App\Models\Order;
use App\Models\VOrdersFullInfo;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;

class OrderRepository
{
    protected $model;
    protected $vOrderFullInfo;

    public function __construct(Order $model, VOrdersFullInfo $vOrderFullInfo)
    {
        $this->model = $model;
        $this->vOrderFullInfo = $vOrderFullInfo;
    }

    public function update(array $data, int $orderId) : void {
        $order = $this->model->find($orderId);
        $order->update($data);
    }

    public function create(array $data) : Order {
        return $this->model->create($data);
    }

    public function findFilteredByProject(int $projectId, array $filters, int $per_page) : LengthAwarePaginator {
        $query = $this->vOrderFullInfo->where('project_id', $projectId);
        if (!empty($filters['client'])) {
            Log::info('CLIENT');
            $query->where(function($q) use ($filters) {
                $q->where('client_name', 'like', '%'.$filters['client'].'%' );
                $q->orWhere('contact', 'like', $filters['client'].'%' );
            });
        }

        if (!empty($filters['delivery_date'])) {
            $query->where('delivery_date', $filters['delivery_date']);
        }
        if (!empty($filters['location'])) {
            $query->where('location', 'like', '%'.$filters['location'].'%');
        }
        if (!empty($filters['member'])) {
            $query->where('member_id', $filters['member']);
        }
        if (!empty($filters['product'])) {
            $query->whereRaw("JSON_SEARCH(products, 'one', ?, NULL, '$[*].product_type') IS NOT NULL", [$filters['product']]);
        }
        if (!empty($filters['states'])) {
            $query->where('state', $filters['states']); 
        }
        $query->orderBy('delivery_date', 'desc');
        $query->orderBy('state', 'asc');
        return $query->paginate($per_page);
    }


    public function findById(int $orderId) : Order {
        return $this->model->find($orderId);
    }
}