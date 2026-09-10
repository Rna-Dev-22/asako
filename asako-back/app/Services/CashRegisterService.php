<?php

namespace App\Services;

use App\Models\CashRegister;
use App\Models\VCashRegistersFlowLib;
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
    
    /**
     * getCashRegisterFlowByProject Récupère les total d'entré, de sortie et de chiffre d'affaire brutes de toutes les caisses d'un projet (PAGINÉ)
     *
     * @param  mixed $projectId
     * @param  mixed $filter
     * @return LengthAwarePaginator
     */
    public function getCashRegisterFlowByProject(int $projectId, array $filter, int $per_page) : LengthAwarePaginator {
        return $this->cashRegisterRepository->findFlowByProject($projectId, $filter, $per_page);
    }

    public function getProjectTotalFlowById(int $projectId) : ?VCashRegistersFlowLib {
        return $this->cashRegisterRepository->getProjectTotalFlowById($projectId);
    }
        
    /**
     * getByProject Récupère une liste paginé des caisses dans un projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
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

    public function deleteCashRegister(int $id) : void {
        $this->cashRegisterRepository->softDelete($id);
    } 

}
