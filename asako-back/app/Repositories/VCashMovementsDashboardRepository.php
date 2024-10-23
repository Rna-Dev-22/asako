<?php

namespace App\Repositories;

use App\Models\VCashMovementsDashboard;
use Illuminate\Database\Eloquent\Collection;

class VCashMovementsDashboardRepository
{
    protected $model;

    public function __construct(VCashMovementsDashboard $model)
    {
        $this->model = $model;
    }

    public function findDashboardByYear(int $projectId, int $year) : Collection {
        return $this->model
        ->where('project_id', $projectId)
        ->where('year_movement', $year)
        ->orderBy('month_movement', 'asc')
        ->get();
    }
}