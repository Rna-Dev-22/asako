<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Profil;
use App\Repositories\ProfilRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Mail;

class ProfilService
{
    protected $profilRepository;
    public function __construct(ProfilRepository $profilRepository)
    {
        $this->profilRepository = $profilRepository;
    }
    
    /**
     * getAll Récupère tous les profiles disponible
     *
     * @return Collection
     */
    public function getAll() : Collection {
        return $this->profilRepository->findAll();
    }
}
