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

    public function update(array $data, int $projectId, int $orderId): void
    {
        $this->findById($projectId, $orderId)->update($data);
    }

    public function create(array $data): Order
    {
        return $this->model->create($data);
    }

    public function findFilteredByProject(int $projectId, array $filters, int $per_page): LengthAwarePaginator
    {
        $query = $this->vOrderFullInfo->where('project_id', $projectId);
        if (! empty($filters['client'])) {
            Log::info('CLIENT');
            $query->where(function ($q) use ($filters) {
                $q->where('client_name', 'like', '%'.$filters['client'].'%');
                $q->orWhere('contact', 'like', $filters['client'].'%');
            });
        }

        if (! empty($filters['delivery_date'])) {
            $query->where('delivery_date', $filters['delivery_date']);
        }
        if (! empty($filters['location'])) {
            $query->where('location', 'like', '%'.$filters['location'].'%');
        }
        if (! empty($filters['member'])) {
            $query->where('member_id', $filters['member']);
        }
        if (! empty($filters['product'])) {
            $query->whereRaw("JSON_SEARCH(products, 'one', ?, NULL, '$[*].product_type') IS NOT NULL", [$filters['product']]);
        }
        if (isset($filters['states'])) {
            $query->where('state', $filters['states']);
        }
        if (isset($filters['is_paid'])) {
            $query->where('is_paid', $filters['is_paid']);
        }
        if (isset($filters['orders'])) {
            switch ($filters['orders']) {
                case Order::SORT_BY_CREATION_DATE_ASC:
                    $query->orderBy('created_at', 'asc');
                    break;
                case Order::SORT_BY_CREATION_DATE_DESC:
                    $query->orderBy('created_at', 'desc');
                    break;
                case Order::SORT_BY_DELIVERY_DATE_ASC:
                    $query->orderBy('delivery_date', 'asc');
                    break;
                case Order::SORT_BY_DELIVERY_DATE_DESC:
                    $query->orderBy('delivery_date', 'desc');
                    break;
                default:
                    $query->orderBy('created_at', 'asc');
                    break;
            }
        }

        return $query->paginate($per_page);
    }

    /**
     * Cherche une commande dans un projet donné.
     *
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException si la commande n'existe pas ou appartient à un autre projet
     */
    public function findById(int $projectId, int $orderId): Order
    {
        return $this->model->where('project_id', $projectId)->findOrFail($orderId);
    }
}
