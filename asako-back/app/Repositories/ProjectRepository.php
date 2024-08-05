<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\VActiveProjectLib;
use Illuminate\Database\Eloquent\Collection;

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
     * @params int $clientId l'identifiant du client
     * @returns une collection des projets appartenant au client
     */
    public function findByClient($clientId) : Collection {
        return $this->model->where(['client_id' => $clientId])->get();
    }

    /**
     * Recherche les projects libellé d'un client
     *
     * @params int $clientId l'identifiant du client
     * @returns une collection des projets appartenant au client
     */
    public function findLabelledByClient($clientId) : Collection {
        return VActiveProjectLib::where(['client_id' => $clientId])->get();
    }

    /**
     * Crée un projet
     *
     * @params Array $data les informations du projet
     * @return void
     */
    public function create($data) : void {
        $this->model->create($data);
    }

    /**
     * Modifie un projet
     *
     * @params Array $data les nouvelles informations du projet
     * @return void
     */
    public function update($data) : void {
        $this->model->update($data);
    }

}
