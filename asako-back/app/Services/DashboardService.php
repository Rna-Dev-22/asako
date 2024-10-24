<?php

namespace App\Services;

use App\Repositories\VAllCashMovementsYearRepository;
use App\Repositories\VCashMovementsDashboardRepository;
use App\Repositories\VNbMembersInProjectRepository;
use App\Repositories\VNbOrdersInProjectRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Collection as SupportCollection;

class DashboardService
{
    protected $vCashMovementsDashboardRepository;
    protected $vAllCashMovementsYearRepository;
    protected $vNbOrdersInProjectRepository;
    protected $vNbMembersInProjectRepository;
    
    public function __construct(VCashMovementsDashboardRepository $vCashMovementsDashboardRepository, VAllCashMovementsYearRepository $vAllCashMovementsYearRepository, VNbOrdersInProjectRepository $vNbOrdersInProjectRepository, VNbMembersInProjectRepository $vNbMembersInProjectRepository)
    {
        $this->vCashMovementsDashboardRepository = $vCashMovementsDashboardRepository;
        $this->vAllCashMovementsYearRepository = $vAllCashMovementsYearRepository;
        $this->vNbOrdersInProjectRepository = $vNbOrdersInProjectRepository;
        $this->vNbMembersInProjectRepository = $vNbMembersInProjectRepository;
    }

    public function getAllYearByProject(int $projectId) : SupportCollection {
        $data = $this->vAllCashMovementsYearRepository->findAllYearByProject($projectId);
        return $data->pluck('y');

    }   

    public function getProfitsDashboardByYear(int $projectId, int $year) : Collection {
        return $this->vCashMovementsDashboardRepository->findDashboardByYear($projectId, $year);
    }

    public function getNbMemberInProject(int $projectId) : int {
        $model = $this->vNbMembersInProjectRepository->findByProject($projectId);
        return $model->nb;
    }
    
    public function getNbOrderInProject(int $projectId) : int {
        $model = $this->vNbOrdersInProjectRepository->findByProject($projectId);
        return $model->nb;
    }


}