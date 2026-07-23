<?php

namespace App\Repositories;

use App\Models\CashMovement;
use App\Models\VCashMovementsLib;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Ramsey\Uuid\Type\Integer;

class CashMovementRepository
{
    protected $model;
    protected $vCashMovementLib;

    public function __construct(CashMovement $model, VCashMovementsLib $vCashMovementLib)
    {
        $this->model = $model;
        $this->vCashMovementLib = $vCashMovementLib;
    }

    public function findById (int $cashMovementId): VCashMovementsLib
    {
        return $this->vCashMovementLib->find($cashMovementId);
    }

    public function findAllProductsByProject(int $projectId)
    {
        return $this->vCashMovementLib
            ->where('project_id', $projectId)
            ->select('product')
            ->distinct()
            ->orderBy('product')
            ->pluck('product');
    }

    public function findFilteredByProject(array $filters, int $projectId): LengthAwarePaginator
    {
        $query = $this->vCashMovementLib->where('project_id', $projectId);
        if (isset($filters['member_id'])) {
            $query->where('member_id', $filters['member_id']);
        }
        if (isset($filters['movement_date'])) {
            $query->whereDate('movement_date', $filters['movement_date']);
        }
        if (isset($filters['start_date']) && isset($filters['end_date'])) {
            $query->whereBetween('movement_date', [$filters['start_date'], $filters['end_date']]);
        } else {
            if (isset($filters['start_date'])) {
                $query->where('movement_date', '>=', $filters['start_date']);
            } else if (isset($filters['end_date'])) {
                $query->where('movement_date', '<=', $filters['end_date']);
            }
        }
        if (isset($filters['product']) && !empty($filters['product'])) {
            $query->where('product', 'like', '%' . $filters['product'] . '%');
        }

        $normalizeToArray = function ($val) {
            if ($val === null) return [];
            return is_array($val) ? $val : [$val];
        };

        if (isset($filters['members'])) {
            $query->whereIn('member_id', $normalizeToArray($filters['members']));
        }

        if (isset($filters['cash_movement_types'])) {
            $query->whereIn('cash_movement_type_id', $normalizeToArray($filters['cash_movement_types']));
        }
        if (isset($filters['cash_registers'])) {
            $query->whereIn('cash_register_id', $normalizeToArray($filters['cash_registers']));
        }
        if (isset($filters['product'])) {
            $query->where('product', 'like', '%' . $filters['product'] . '%');
        }
        if (isset($filters['supplier_id'])) {
            $query->where('supplier_id', $normalizeToArray($filters['supplier_id']));
        }
        if (isset($filters['suppliers'])) {
            $query->whereIn('supplier_id', $normalizeToArray($filters['suppliers']));
        }
        if (isset($filters['suppliers'])) {
            $query->whereIn('supplier_id', $normalizeToArray($filters['suppliers']));
        }
        if (isset($filters['quantity'])) {
            $query->where('quantity', $filters['quantity']);
        }
        if (isset($filters['min_quantity']) && isset($filters['max_quantity'])) {
            $query->whereBetween('quantity', [$filters['min_quantity'], $filters['max_quantity']]);
        }
        if (isset($filters['unit_price'])) {
            $query->where('unit_price', $filters['unit_price']);
        }
        if (isset($filters['total_inflow'])) {
            $query->where('total_inflow', $filters['total_inflow']);
        }
        if (isset($filters['min_inflow']) && isset($filters['max_inflow'])) {
            $query->whereBetween('total_inflow', [$filters['min_inflow'], $filters['max_inflow']]);
        }
        if (isset($filters['total_outflow'])) {
            $query->where('total_outflow', $filters['total_outflow']);
        }
        if (isset($filters['min_outflow']) && isset($filters['max_outflow'])) {
            $query->whereBetween('total_outflow', [$filters['min_outflow'], $filters['max_outflow']]);
        }
        if (isset($filters['project_id'])) {
            $query->where('project_id', $filters['project_id']);
        }
        $query->orderBy('movement_date', 'desc')->orderBy('id', 'desc');
        return $query->paginate(CashMovement::CASH_MOVEMENT_PAGINATION);
    }

    /**
     * findByCashRegisterId Récupère tous les mouvements dans une caisse
     *
     * @param  mixed $cashRegisterId
     * @return LengthAwarePaginator
     */
    public function findByCashRegisterId($cashRegisterId): LengthAwarePaginator
    {
        return $this->vCashMovementLib
            ->where(['cash_register_id' => $cashRegisterId])
            ->orderBy('movement_date', 'desc')
            ->orderBy('id', 'desc')
            ->paginate(CashMovement::CASH_MOVEMENT_PAGINATION);
    }

    /**
     * Récupère tous les mouvements filtrés (sans pagination)
     *
     * @param array $filter
     * @param int $projectId
     * @return Collection
     */
    public function findAllFilteredByProject(array $filter, int $projectId): Collection
    {
        $query = VCashMovementsLib::where('project_id', $projectId);

        // Filtre par date de début
        if (!empty($filter['start_date'])) {
            $query->where('movement_date', '>=', $filter['start_date']);
        }

        // Filtre par date de fin
        if (!empty($filter['end_date'])) {
            $query->where('movement_date', '<=', $filter['end_date']);
        }

        // Tri par date décroissante
        $query->orderBy('movement_date', 'desc');

        return $query->get();
    }

    /**
     * findByProjectId Récupère tous les mouvements de caisse d'un projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function findByProjectId($projectId): LengthAwarePaginator
    {
        return $this->vCashMovementLib
            ->where(['project_id' => $projectId])
            ->orderBy('movement_date', 'desc')
            ->orderBy('id', 'desc')
            ->paginate(CashMovement::CASH_MOVEMENT_PAGINATION);
    }

    /**
     * create Ajoute un nouveau mouvement de caisse
     *
     * @param  mixed $data
     * @return CashMovement
     */
    public function create(array $data): CashMovement
    {
        return $this->model->create($data);
    }

    /**
     * update Met à jour un mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $cashMovementId
     * @return void
     */
    public function update(array $data, int $cashMovementId): void
    {
        $cashMovement = $this->model->findOrFail($cashMovementId);
        $cashMovement->update($data);
    }

    /**
     * delete Supprimer un mouvement de caisse
     *
     * @param  mixed $cashMovementId
     * @return void
     */
    public function delete($cashMovementId): void
    {
        $cashMovement = $this->model->findOrFail($cashMovementId);
        $cashMovement->update(['deleted_at' => Carbon::now()]);
    }
}