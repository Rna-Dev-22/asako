<?php

namespace App\Repositories;

use App\Models\CashMovementType;
use Illuminate\Database\Eloquent\Collection;

class CashMovementTypeRepository
{
    protected $model;

    public function __construct(CashMovementType $model)
    {
        $this->model = $model;
    }
    
    /**
     * findAllByProject Récupère tous les mouvements de caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findAllByProject($projectId) : Collection {
        return $this->model->where(['project_id' => $projectId])->get();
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
