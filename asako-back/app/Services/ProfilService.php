<?php

namespace App\Services;

use App\Mail\RegisterMail;
use App\Models\Profil;
use App\Repositories\ProfilRepository;
use App\Repositories\UserRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Mail;

class ProfilService
{
    protected $profilRepository;
    protected $userRepository;
    public function __construct(ProfilRepository $profilRepository, UserRepository $userRepository)
    {
        $this->profilRepository = $profilRepository;
        $this->userRepository = $userRepository;
    }
    
    /**
     * getAll Récupère tous les profiles disponible
     *
     * @return Collection
     */
    public function getAll() : Collection {
        return $this->profilRepository->findAll();
    }
    /**
     * update Met à jour un profil
     *
     * @param  int $profilId
     * @param  array $data
     * @return void
     */
    public function updateProfil(int $profilid, array $data) : void {
        // $profil = $this->profilRepository->update($data, $profilId);
        // if (!$profil) {
        //     throw new \Exception("Profil not found");
        // }
        // $profil->updateProfil($data);
        // Mail::to($profil->user->email)->send(new RegisterMail($profil));
        $this->userRepository->update($data, $profilid);
    }
    
}