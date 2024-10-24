<?php

namespace App\Repositories;

use App\Models\VNbMembersInProject;

class VNbMembersInProjectRepository
{
    protected $model;

    public function __construct(VNbMembersInProject $model)
    {
        $this->model = $model;
    }

    
    public function findByProject(int $projectId) : VNbMembersInProject {
        return $this->model->find($projectId);
    } 
}