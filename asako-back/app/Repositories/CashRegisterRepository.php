<?php

namespace App\Repositories;

use App\Models\CashRegister;
use Illuminate\Database\Eloquent\Collection;

class CashRegisterRepository
{
    protected $model;

    public function __construct(CashRegister $model)
    {
        $this->model = $model;
    }
    
    /**
     * findAllByProject Récupère toutes les caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findAllByProject($projectId) : Collection {
        return $this->model->where(['project_id' => $projectId])->get();
    }

        
}
