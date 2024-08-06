<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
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
     * @param CreateProjectRequest $request la requête contenant les informations du projet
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
     * @return Array les projets du client connecté et le nombre de projet
     */
    public function getClientConnectedProject() : Array {
        $projects = $this->projectRepository->findLabelledByClient(auth()->user()->id);
        return [
            'projects' => $projects,
            'nb_project' => count($projects)
        ];
    }

    /**
     * Met à jour le projet
     * 
     * @param UpdateProjectRequest $request la requête contenant les nouveaux informations du projet
     * @param $id l'identifiant du projet
     */
    public function updateProject(UpdateProjectRequest $request, $id) : void {
        $data = $request->validated();
        $this->projectRepository->update($data, $id);
    }


    /**
     * Supprime le projet
     * 
     * @param integer $id l'identifiant du projet à supprimer
     */
    public function deleteProject($id) : void {
        $this->projectRepository->delete($id);
    }

}
