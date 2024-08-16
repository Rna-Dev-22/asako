<?php

namespace App\Services;

use App\Models\CashRegister;
use App\Repositories\CashRegisterRepository;
use Illuminate\Database\Eloquent\Collection;

class CashRegisterService
{
    
    protected $productRepository;
    public function __construct(CashRegisterRepository $productRepository)
    {
        $this->productRepository = $productRepository;
    }
        
    /**
     * getAllByProject Récupère toutes les caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getAllByProject($projectId) : Collection {
        return $this->productRepository->findAllByProject($projectId);
    }
}
