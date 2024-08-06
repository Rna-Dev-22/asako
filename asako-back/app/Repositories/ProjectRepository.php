<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\VActiveProjectLibAll;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class ProjectRepository
{
    protected $model;

    public function __construct(Project $model)
    {
        $this->model = $model;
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
        return VActiveProjectLibAll::where(['client_id' => $clientId])->get();
    }

    /**
     * Crée un projet
     *
     * @param Array $data les informations du projet
     * @return void
     */
    public function create($data) : void {
        $this->model->create($data);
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
