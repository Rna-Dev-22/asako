<?php

namespace App\Repositories;

use App\Models\CashMovementType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class CashMovementTypeRepository
{
    protected $model;

    public function __construct(CashMovementType $model)
    {
        $this->model = $model;
    }
    
    /**
     * create Crée un nouveau type de mouvement de caisse
     *
     * @param  mixed $data
     * @return CashMovementType
     */
    public function create(array $data) : CashMovementType {
        return $this->model->create($data);
    }
        
    /**
     * update Met à jour le type de mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function update(array $data, int $id) : void {
        $cashMovementType = $this->model->findOrFail($id);
        $cashMovementType->update($data);
    }
    
    public function softDelete(int $id) : void {
        $cashMovementType = $this->model->findOrFail($id);
        $cashMovementType->update(['delete_at' => now()]);
    }
    
    /**
     * findAllByProject Récupère tous les mouvements de caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findAllByProject($projectId) : Collection {
        return $this->model
            ->where(['project_id' => $projectId])
            ->whereNull('delete_at')
            ->orderBy('name', 'asc')
            ->get();
    }

    public function findByProject(int $projectId) : LengthAwarePaginator {
        return $this->model
        ->where(['project_id'=>$projectId])
        ->whereNull('delete_at')
        ->paginate(CashMovementType::CASH_MOVEMENT_TYPE_PAGINATE);
    }
    
    /**
     * findById Récupère le type de mouvement via son ID
     *
     * @param  mixed $id
     * @return CashMovementType
     */
    public function findById($id) : CashMovementType {
        return $this->model->find($id);
    }
}
