<?php

namespace App\Services;

use App\Models\CashMovementType;
use App\Repositories\CashMovementTypeRepository;
use Illuminate\Database\Eloquent\Collection;

class CashMovementTypeService
{
    protected $cashMovementTypeRepository;
    public function __construct(CashMovementTypeRepository $cashMovementTypeRepository)
    {
        $this->cashMovementTypeRepository = $cashMovementTypeRepository;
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


    public function getCashMovementTypeById($id) : CashMovementType {
        return $this->cashMovementTypeRepository->findById($id);
    }
}
