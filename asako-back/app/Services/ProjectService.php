<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Repositories\ProjectRepository;
use Illuminate\Database\Eloquent\Collection;

class ProjectService
{
    protected $projectRepository;
    public function __construct(ProjectRepository $projectRepository)
    {
        $this->projectRepository = $projectRepository;
    }

    /**
     * Crée un nouveau projet
     *
     * @params Array $data les informations nécessaire au projet
     * @return void
     */
    public function createProject(CreateProjectRequest $request) : void {
        $data = $request->validated();
        $data['client_id'] = auth()->user()->id;
        $this->projectRepository->create($data);
    }

    /**
     * Récupère tous les projets du client connecté
     *
     * @return Collection les projets du client connecté
     */
    public function getClientConnectedProject() : Collection {
        return $this->projectRepository->findLabelledByClient(auth()->user()->id);
    }

}
