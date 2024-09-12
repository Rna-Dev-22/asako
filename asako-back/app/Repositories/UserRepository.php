<?php

namespace App\Repositories;

use App\Exceptions\UserExistException;
use App\Models\User;
use App\Models\VProjectUserNotInCard;
use App\Models\VTaskCardMembersLib;
use App\Models\VUsersWithProfilInProject;
use App\Models\VUsersWithRoles;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Hash;

class UserRepository
{
    protected $model;
    protected $vUsersWithRoles;
    protected $vUsersWithProfilInProject;
    protected $vProjectUserNotInCard;
    protected $vTaskCardMemberLib;

    public function __construct(
        User $model, VUsersWithRoles $vUsersWithRoles, VUsersWithProfilInProject $vUsersWithProfilInProject, VProjectUserNotInCard $vProjectUserNotInCard, VTaskCardMembersLib $vTaskCardMemberLib)
    {
        $this->model = $model;
        $this->vUsersWithRoles = $vUsersWithRoles;
        $this->vUsersWithProfilInProject = $vUsersWithProfilInProject;
        $this->vProjectUserNotInCard = $vProjectUserNotInCard;
        $this->vTaskCardMemberLib = $vTaskCardMemberLib;
    }

    public function findUserInCardByName( string $name, int $cardId) : Collection {
        return $this->vTaskCardMemberLib
        ->where('task_card_id', $cardId)
        ->where('first_name', 'like', '%'.$name.'%')
        ->whereOr('last_name', 'like', '%'.$name.'%')
        ->get();
    }

    public function findUserInProjectButNotInCardByName(string $name, int $cardId) : Collection {
        return $this->vProjectUserNotInCard
        ->where('task_card_id', $cardId)
        ->where('first_name', 'like', '%'.$name.'%')
        ->whereOr('last_name', 'like', '%'.$name.'%')
        ->get();
    }

    public function findById(int $userId) : User {
        return $this->model->find($userId);
    }
    
    /**
     * findUsersWithProfilInProjectById Récupère l'utilisateur avec son profil dans un projet
     *
     * @param  mixed $userId
     * @param  mixed $projectId
     * @return VUsersWithProfilInProject
     */
    public function findUsersWithProfilInProjectById(int $userId, int $projectId) : VUsersWithProfilInProject {
        return $this->vUsersWithProfilInProject->where(['id' => $userId, 'project_id' => $projectId])->first();
    }

    /**
     * Enregistre un nouveau client dans la base de données
     *
     * @params array $data les informations du nouveau client
     */
    public function create(array $data)
    {
        if ($this->findByMail($data['mail']) !== null) throw new UserExistException();
        $data['password'] = isset($data['password']) ? Hash::make($data['password']) : null;
        return $this->model->create($data);
    }

    /**
     * Recherche un client ayant par rapport à son mail
     *
     * @params string $mail le mail de la personne à rechercher
     */
    public function findByMail(string $mail)
    {
        $client = $this->model->where(['mail' => $mail])->first();
        return $client;
    }


    public function findByProject(int $projectId) : Collection {
        return $this->vUsersWithRoles->where(['project_id' => $projectId])->get();
    }


    public function update(array $data, int $userId) : void {
        $user = $this->model->findOrFail($userId);
        $user->update($data);
    }
}
