<?php

namespace App\Services;

use App\Models\CashRegister;
use App\Repositories\CashRegisterRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class CashRegisterService
{
    
    protected $cashRegisterRepository;
    public function __construct(CashRegisterRepository $cashRegisterRepository)
    {
        $this->cashRegisterRepository = $cashRegisterRepository;
    }
    
    public function getByProject($projectId) : LengthAwarePaginator {
        return $this->cashRegisterRepository->findByProject($projectId);
    }
        
    /**
     * getAllByProject Récupère toutes les caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getAllByProject($projectId) : Collection {
        return $this->cashRegisterRepository->findAllByProject($projectId);
    }

    /**
     * updateCashRegister Met à jour une caisse
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function updateCashRegister(array $data, int $id) : void {
        $this->cashRegisterRepository->update($data, $id);
    }
    
    /**
     * saveNewCashRegister Enregistre une nouvelle caisse
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return CashRegister
     */
    public function saveNewCashRegister(array $data, int $projectId) : CashRegister {
        $data['project_id'] = $projectId;
        return $this->cashRegisterRepository->create($data);
    }



}
