<?php

namespace App\Repositories;

use App\Exceptions\UserExistException;
use App\Models\User;
use App\Models\VUsersWithRoles;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Hash;

class UserRepository
{
    protected $model;
    protected $vUsersWithRoles;

    public function __construct(User $model, VUsersWithRoles $vUsersWithRoles)
    {
        $this->model = $model;
        $this->vUsersWithRoles = $vUsersWithRoles;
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
