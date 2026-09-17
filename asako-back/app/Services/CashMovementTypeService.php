<?php

namespace App\Services;

use App\Models\CashMovementType;
use App\Repositories\CashMovementTypeRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class CashMovementTypeService
{
    protected $cashMovementTypeRepository;
    
    public function __construct(CashMovementTypeRepository $cashMovementTypeRepository)
    {
        $this->cashMovementTypeRepository = $cashMovementTypeRepository;
    }
    
    /**
     * updateCashMovementType Met à jour un type de mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function updateCashMovementType(array $data, int $id) : void {
        $this->cashMovementTypeRepository->update($data, $id);
    }
    
    /**
     * addNewCashMovementType Ajoute un nouveau type de mouvement dans le projet
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return CashMovementType
     */
    public function addNewCashMovementType(array $data, int $projectId) : CashMovementType {
        $data['project_id'] = $projectId;
        return $this->cashMovementTypeRepository->create($data);
    }
    
    /**
     * getAllCashMovementTypeByProject Récupère tous les types de mouvements de caisse par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getAllCashMovementTypeByProject($projectId) : Collection {
        return $this->cashMovementTypeRepository->findAllByProject($projectId);
    }

    /**
     * getCashMovementTypeByProject Récupère une liste paginée des types de mouvements de caisse dans un projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function getCashMovementTypeByProject($projectId) : LengthAwarePaginator {
        return $this->cashMovementTypeRepository->findByProject($projectId);
    }

    public function deleteCashMovementType(int $id) : void {
        $this->cashMovementTypeRepository->softDelete($id);
    }
    
    /**
     * getCashMovementTypeById Récupère le type de mouvement de caisse par son ID
     *
     * @param  mixed $id
     * @return CashMovementType
     */
    public function getCashMovementTypeById($id) : CashMovementType {
        return $this->cashMovementTypeRepository->findById($id);
    }
}
