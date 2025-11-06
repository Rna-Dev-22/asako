<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\VActiveProjectLibAll;
use App\Models\VProjectsFlow;
use App\Models\VProjectsWithUserProfil;
use App\Models\ViewActiveProjectsWithUser;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use App\Models\RemunerationFixe;
use App\Models\ProjectUserRole;

class ProjectRepository
{
    protected $model;
    protected $vActiveProjectLibAll;
    protected $vProjectFlow;
    protected $vProjectsWithUserProfil;
    protected $viewActiveProjectsWithUser;

    public function __construct(Project $model, VActiveProjectLibAll $vActiveProjectLibAll, VProjectsFlow $vProjectFlow, VProjectsWithUserProfil $vProjectsWithUserProfil, ViewActiveProjectsWithUser $viewActiveProjectsWithUser)
    {
        $this->model = $model;
        $this->vActiveProjectLibAll = $vActiveProjectLibAll;
        $this->vProjectFlow = $vProjectFlow;
        $this->vProjectsWithUserProfil = $vProjectsWithUserProfil;
        $this->viewActiveProjectsWithUser = $viewActiveProjectsWithUser;
    }

    public function findUserProfilInProject(int $projectId, int $userId): ?VProjectsWithUserProfil {
        return $this->vProjectsWithUserProfil->where([
                'id' => $projectId,
                'user_id' => $userId
            ])
            ->first();
    }
    public function findUserRoleIdsInProject(int $projectId, int $userId): array
    {
        return ProjectUserRole::query()
            ->active()
            ->forUserProject($userId, $projectId)
            ->pluck('role_id')
            ->map(fn ($id) => (int) $id)
            ->toArray();
    }
    
    public function findFlowById($projectId) : VProjectsFlow {
        return $this->vProjectFlow->findOrFail($projectId);
    }

    /**
     * findById Récupère le project par son ID
     *
     * @param  mixed $projectId
     * @return Project
     */
    public function findById($projectId) : VActiveProjectLibAll {
        return $this->vActiveProjectLibAll->find($projectId);
    }

    /**
     * Recherche les projets d'un client
     *
     * @param int $clientId l'identifiant du client
     * @returns une collection des projets appartenant au client
     */
    public function findByClient($clientId) : Collection {
        return $this->model->where(['client_id' => $clientId])->get();
    }

    /**
     * Recherche les projects libellé d'un utilisateur
     *
     * @param int $userId l'identifiant de l'utilisateur
     * @return Collection
     */
    public function findLabelledByClient(int $userId): Collection{
        return $this->viewActiveProjectsWithUser->where('user_id', $userId)->get();
    }

    /**
     * Crée un projet
     *
     * @param Array $data les informations du projet
     * @return Project
     */
    public function create($data) : Project {
        return $this->model->create($data);
    }

    /**
     * Modifie un projet
     *
     * @param Array $data les nouvelles informations du projet
     * @return void
     */
    public function update($data, $id) : Project
    {
        $project = $this->model->findOrFail($id);
        $project->update($data);
        return $project; 
    }


    /**
     * Supprime le projet 
     * 
     * @param integer $id l'identifiant du projet à supprimer
     */
    public function delete($id) : void {
        $project = $this->model->findOrFail($id);
        $project->update(['deleted_at' => Carbon::now()]);
    }
    
    public function findProjectModelById($projectId): Project
    {
        return $this->model->findOrFail($projectId);
    }

    public function findRemunerationFixeByUserAndProject($projectId, $userId): ?RemunerationFixe
    {
        return RemunerationFixe::where('project_id', $projectId)
            ->where('user_id', $userId)
            ->orderByDesc('id')
            ->first();
    }

    public function isUserMember(int $projectId, int $userId): bool
    {
        return $this->model->where('id', $projectId)
                           ->whereHas('users', function ($query) use ($userId) {
                               $query->where('user_id', $userId);
                           })
                           ->exists();
    }

}
