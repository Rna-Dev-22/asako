<?php

namespace App\Services;

use App\Repositories\RemunerationFixeRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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

    /** Création / mise à jour d'une rémunération fixe (upsert) */
    public function storeOrUpdate(array $payload)
    {
        foreach (['project_id','user_id','year','month','salaire'] as $f) {
            if (!isset($payload[$f])) {
                throw ValidationException::withMessages([$f => 'Champ requis']);
            }
        }

        $projectId = (int)$payload['project_id'];
        $userId    = (int)$payload['user_id'];
        $year      = (int)$payload['year'];
        $month     = (int)$payload['month'];

        $salaire   = (float)$payload['salaire'];
        $prime     = isset($payload['prime'])     ? (float)$payload['prime']     : 0.0;
        $penalite  = isset($payload['penalite'])  ? (float)$payload['penalite']  : 0.0;
        $status    = isset($payload['status'])
            ? (int) in_array($payload['status'], [1,'1',true,'true','on','yes'], true)
            : 0;
        $cashMove  = $payload['cash_movement_id'] ?? null;

        $total = $salaire + $prime - $penalite;

        return DB::transaction(function () use ($projectId, $userId, $year, $month, $salaire, $prime, $penalite, $total, $status, $cashMove) {
            $data = [
                'salaire'          => $salaire,
                'prime'            => $prime,
                'penalite'         => $penalite,
                'salaire_total'    => $total,
                'status'           => $status,
                'cash_movement_id' => $cashMove,
            ];

            return $this->repository->upsertByUserProjectPeriod(
                $projectId, $userId, $year, $month, $data
            );
        });
    }
}
