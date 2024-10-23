<?php

namespace App\Repositories;

use App\Models\VAllCashMovementsYear;
use Illuminate\Database\Eloquent\Collection;

class VAllCashMovementsYearRepository
{
    protected $model;

    public function __construct(VAllCashMovementsYear $model)
    {
        $this->model = $model;
    }

    public function findAllYearByProject(int $projectId) : Collection {
        return $this->model->where('project_id', $projectId)->get();
    }
}