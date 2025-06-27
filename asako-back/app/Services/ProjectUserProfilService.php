<?php

namespace App\Services;

use App\Repositories\ProjectUserProfilRepository;
use App\Models\ProjectUserProfil;

class ProjectUserProfilService
{
    protected $projectUserProfilRepository;
    public function __construct(ProjectUserProfilRepository $projectUserProfilRepository)
    {
        $this->projectUserProfilRepository = $projectUserProfilRepository;
    }

    /**
     * attributeProfil attribue un profil a un utilisateur dans un projet
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @param  mixed $profilId l'ID du profil
     * @return void
     */
    public function attributeProfil(int $userId, int $projectId, int $profilId) : void
    {
        try {
            $data=[
                'user_id' => $userId,
                'project_id' => $projectId,
                'profil_id' => $profilId,
                'deleted_at' => null
            ];
            $this->projectUserProfilRepository->create($data);
        } catch (\Exception $e) {
            throw $e;
        }
    }
    
    /**
     * changeProfil Change le profile de l'utilisateur dans le projet.
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @param  mixed $profilId
     * @return void
     */
    public function changeProfil($userId, $projectId, $profilId) : void {
        $data=[
            'profil_id' => $profilId
        ];
        $this->projectUserProfilRepository->update($data, $userId, $projectId);
    }
    
    /**
     * removeProfil Enleve le profil de l'utilisateur dans le projet.
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @return void
     */
    public function removeProfil($userId, $projectId) : void {
        $this->projectUserProfilRepository->delete($userId, $projectId);
    }
}
