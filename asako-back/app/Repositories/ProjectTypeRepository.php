<?php

namespace App\Repositories;

use App\Models\ProjectType;
use Illuminate\Database\Eloquent\Collection;

class ProjectTypeRepository
{
    protected $model;

    public function __construct(ProjectType $model)
    {
        $this->model = $model;
    }

    /**
     * Récupère tous les types de projet
     *
     * @return Collection une liste de tous les types de projets existant
     */
    public function all() : Collection {
        return $this->model->all();
    }

}
