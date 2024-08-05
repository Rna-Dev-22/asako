<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Repositories\ProjectTypeRepository;
use Illuminate\Database\Eloquent\Collection;

class ProjectTypeService
{
    protected $projectTypeRepository;
    public function __construct(ProjectTypeRepository $projectTypeRepository)
    {
        $this->projectTypeRepository = $projectTypeRepository;
    }


    /**
     * Récupère tous les types de projets
     *
     * @return Collection une collection de tous les types de projets
     */
    public function getAllProjectType() : Collection {
        return $this->projectTypeRepository->all();
    }


}
