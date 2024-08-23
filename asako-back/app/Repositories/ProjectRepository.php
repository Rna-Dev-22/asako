<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\VActiveProjectLibAll;
use App\Models\VProjectsFlow;
use App\Models\VProjectsWithUserProfil;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ProjectRepository
{
    protected $model;
    protected $vActiveProjectLibAll;
    protected $vProjectFlow;
    protected $vProjectsWithUserProfil;

    public function __construct(Project $model, VActiveProjectLibAll $vActiveProjectLibAll, VProjectsFlow $vProjectFlow, VProjectsWithUserProfil $vProjectsWithUserProfil)
    {
        $this->model = $model;
        $this->vActiveProjectLibAll = $vActiveProjectLibAll;
        $this->vProjectFlow = $vProjectFlow;
        $this->vProjectsWithUserProfil = $vProjectsWithUserProfil;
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
     * Recherche les projects libellé d'un client
     *
     * @param int $clientId l'identifiant du client
     * @returns une collection des projets appartenant au client
     */
    public function findLabelledByClient($clientId) : Collection {
        return $this->vProjectsWithUserProfil->where(['user_id' => $clientId])->get();
        // return $this->vActiveProjectLibAll
        // ->join('project_user_roles as pur', 'pur.project_id', '=', 'v_active_projects_lib_all.id')
        // ->select('v_active_projects_lib_all.id', 'v_active_projects_lib_all.name', 'v_active_projects_lib_all.description', 'v_active_projects_lib_all.client_id', 'v_active_projects_lib_all.project_type_id', 'v_active_projects_lib_all.project_type')
        // ->where('pur.user_id', $clientId)
        // ->groupBy('v_active_projects_lib_all.id', 'v_active_projects_lib_all.name', 'v_active_projects_lib_all.description', 'v_active_projects_lib_all.client_id', 'v_active_projects_lib_all.project_type_id', 'v_active_projects_lib_all.project_type')
        // ->get();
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
    public function update($data, $id) : void {
        $project = $this->model->findOrFail($id);
        $project->update($data);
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

}
