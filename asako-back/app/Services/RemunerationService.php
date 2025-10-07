<?php

namespace App\Services;

use App\Repositories\RemunerationRepository;

class RemunerationService
{
    protected $remunerationRepo;

    public function __construct(RemunerationRepository $remunerationRepo)
    {
        $this->remunerationRepo = $remunerationRepo;
    }

    public function isUserPaid($userId, $year, $month)
    {
        return $this->remunerationRepo->isPaidForPeriod($userId, $year, $month);
    }

    public function payUser($userId, $year, $month)
    {
        return $this->remunerationRepo->pay($userId, $year, $month);
    }
   public function unpayUser($userId, $year, $month)
    {
        return $this->remunerationRepo->unpay($userId, $year, $month);
    }

    public function getAllPayments($year, $month)
    {
        return $this->remunerationRepo->getAllForPeriod($year, $month);
    }
    public function cleanRemunerationsWithZeroPoints()
    {
        return $this->remunerationRepo->cleanZeroPointRemunerations();
    }
    public function updateOrCreateFixeSalary(int $projectId, int $userId, float $montant): void
    {
        $this->remunerationRepo->updateOrCreateFixe($projectId, $userId, $montant);
    }
    
}
