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

    
    /**
     * create Enregistre une nouvelle caisse
     *
     * @param  mixed $data les informations de la caisse
     * @param  mixed $projectId l'ID du projet
     * @return CashRegister
     */
    public function create(array $data) : CashRegister {
        return $this->model->create($data);
    }

    
    /**
     * update Met à jour les informations d'une caisse
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function update(array $data, int $id) : void {
        $cashRegister = $this->model->findOrFail($id);
        $cashRegister->update($data);
    }

        
}
