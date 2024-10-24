<?php

namespace App\Repositories;

use App\Models\VNbOrdersInProject;

class VNbOrdersInProjectRepository
{
    protected $model;

    public function __construct(VNbOrdersInProject $model)
    {
        $this->model = $model;
    }

    public function findByProject(int $projectId) : VNbOrdersInProject {
        return $this->model->find($projectId);
    } 
}