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

    public function isUserPaid($userId)
    {
        return $this->remunerationRepo->isPaidForCurrentMonth($userId);
    }

    public function payUser($userId)
    {
        return $this->remunerationRepo->pay($userId);
    }

    public function unpayUser($userId)
    {
        return $this->remunerationRepo->unpay($userId);
    }

    public function getAllPayments()
    {
        return $this->remunerationRepo->getAllForCurrentMonth();
    }

    public function cleanRemunerationsWithZeroPoints()
    {
        return $this->remunerationRepo->cleanZeroPointRemunerations();
    }

}
