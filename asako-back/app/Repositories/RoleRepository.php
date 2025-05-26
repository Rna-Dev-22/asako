<?php

namespace App\Repositories;

use App\Models\Role;
use Illuminate\Database\Eloquent\Collection;

class RoleRepository
{
    protected $model;

    public function __construct(Role $model)
    {
        $this->model = $model;
    }

    
    /**
     * findAll Récupère tous les postes 
     *
     * @return Collection
     */
    public function findAll() : Collection {
        return $this->model->all();
    }

    public function getRoleNameById(array $ids): array
    {
        return Role::whereIn('id', $ids)->pluck('name')->toArray();
    }
}
