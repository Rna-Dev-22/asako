<?php

namespace App\Repositories;

use App\Models\FacebookPage;

class FacebookPageRepository
{
    protected $model;

    public function __construct(FacebookPage $model)
    {
        $this->model = $model;
    }

    /**
     * Créer une nouvelle page
     */
    public function create(array $data)
    {
        return $this->model->create($data);
    }

    /**
     * Récupérer une page par ID Facebook
     */
    public function findByPageId(string $pageId)
    {
        return $this->model->where('page_id', $pageId)->first();
    }

    /**
     * Récupérer toutes les pages pour un projet
     */
    public function getByProject(int $projectId)
    {
        return $this->model->where('project_id', $projectId)->get();
    }

    /**
     * Mettre à jour une page
     */
    public function update(FacebookPage $page, array $data)
    {
        $page->update($data);
        return $page;
    }
}
