<?php

namespace App\Repositories;

use App\Models\ProjectUserProfil;
use Carbon\Carbon;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class ProjectUserProfilRepository
{
    protected $model;

    public function __construct(ProjectUserProfil $model)
    {
        $this->model = $model;
    }

    /**
     * create Enregistre un nouveau project_user_profil
     *
     * @param  mixed $data
     * @return ProjectUserProfil
     */
    public function create(array $data) : ProjectUserProfil {
        $userProfils = $this->model->where([
            'user_id' => $data['user_id'],
            'profil_id' => $data['profil_id']
        ])->first();
        if ($userProfils !== null) {
            $data['deleted_at'] = null;
            $userProfils->update($data);
            return $userProfils;
        } else {
            return $this->model->create($data);
        }
        
    }

        
    /**
     * update Met à jour le profil de l'utilisateur dans un projet.
     *
     * @param  mixed $data
     * @param  mixed $userId
     * @param  mixed $projectId
     * @return void
     */
    public function update(array $data, int $userId, int $projectId) : void {
        $projectUserProfil = $this->model->where(['user_id' => $userId, 'project_id' => $projectId])->first();
        if (!$projectUserProfil) throw new Exception("Profil non trouvé");
        $projectUserProfil->update($data);
    }
    
    /**
     * delete Supprime le profil de l'utilisateur dans un projet
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @return void
     */
    public function delete(int $userId, int $projectId ) : void {
        $projectUserProfil = $this->model->where(['user_id' => $userId, 'project_id' => $projectId])->first();
        $projectUserProfil->update(['deleted_at' => Carbon::now()]);
    }
}
