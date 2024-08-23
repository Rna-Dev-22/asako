<?php

namespace App\Repositories;

use App\Models\Profil;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Hash;

class ProfilRepository
{
    protected $model;

    public function __construct(Profil $model)
    {
        $this->model = $model;
    }

    
    /**
     * findAll Récupère tous les profils disponibles
     *
     * @return Collection
     */
    public function findAll() : Collection{
        return $this->model->all();
    }

}
