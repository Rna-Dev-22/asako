<?php

namespace App\Services;

use App\Repositories\RemunerationFixeRepository;

class RemunerationFixeService
{
    protected $repository;

    public function __construct(RemunerationFixeRepository $repository)
    {
        $this->repository = $repository;
    }

    public function getAllByProject($projectId)
    {
        return $this->repository->getAllByProject($projectId);
    }

    public function updateStatus($id, $status)
    {        
        $status = (int) $status === 1 ? 1 : 0;

        return $this->repository->updateStatus($id, $status);
    }
    public function updateAmounts($id, $data)
    {
        return $this->repository->updateAmounts($id, $data);
    }
    public function getAllByProjectPaginated($projectId, $perPage = 10)
    {
        return $this->repository->getAllByProjectPaginated($projectId, $perPage);
    }

    public function getFilteredByProjectPaginated($projectId, $filters = [], $perPage = 10)
    {
        return $this->repository->getFilteredByProjectPaginated($projectId, $filters, $perPage);
    }
    public function linkCashMovement($id, $cashMovementId = null)
    {
        return $this->repository->updateCashMovementLink($id, $cashMovementId);
    }
    
}
