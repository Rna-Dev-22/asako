<?php

namespace App\Repositories;

use App\Models\CashMovement;
use App\Models\VCashMovementsLib;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class CashMovementRepository
{
    protected $model;
    protected $vCashMovementLib;

    public function __construct(CashMovement $model, VCashMovementsLib $vCashMovementLib)
    {
        $this->model = $model;
        $this->vCashMovementLib = $vCashMovementLib;
    }
    
    /**
     * findByProjectId Récupère tous les mouvements de caisse d'un projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findByProjectId($projectId) : Collection {
        return $this->vCashMovementLib
        ->where(['project_id' => $projectId])
        ->orderBy('movement_date', 'desc')
        ->get();
    }
    
    /**
     * create Ajoute un nouveau mouvement de caisse
     *
     * @param  mixed $data
     * @return CashMovement
     */
    public function create(array $data) : CashMovement {
        return $this->model->create($data);
    }
    
    /**
     * update Met à jour un mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $cashMovementId
     * @return void
     */
    public function update(array $data, int $cashMovementId) : void {
        $cashMovement = $this->model->findOrFail($cashMovementId);
        $cashMovement->update($data);
    }
            
    /**
     * delete Supprimer un mouvement de caisse
     *
     * @param  mixed $cashMovementId
     * @return void
     */
    public function delete($cashMovementId) : void {
        $cashMovement = $this->model->findOrFail($cashMovementId);
        $cashMovement->update(['deleted_at' => Carbon::now()]);
    }
}
