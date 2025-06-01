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
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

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

    public function findUserInCard(int $cardId) : Collection {
        return $this->vTaskCardMemberLib
        ->where('task_card_id', $cardId)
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
        return $this->vUsersWithRoles
            ->where(['project_id' => $projectId])
            ->orderBy('first_name', 'asc')
            ->get();
    }

    public function findFilteredAndPaginatedByProject(int $projectId, array $filters, int $perPage = User::USER_PAGINATION): LengthAwarePaginator {
        // Initialise la requête pour filtrer par `project_id`
        $query = $this->vUsersWithRoles->where('project_id', $projectId);
    
        // Filtre par nom si `name` est fourni
        if (isset($filters['name'])) { 
            $name = $filters['name'];
            $query->where(function($q) use ($name) {
                $q->where('first_name', 'like', '%' . $name . '%')
                  ->orWhere('last_name', 'like', '%' . $name . '%');        
            });
        }
    
        // Filtre par profils si `profils` est fourni
        if (isset($filters['profils'])) {
            $query->whereIn('profil_id', $filters['profils']);
        }
    
        // Filtre par rôles si `roles` est non vide
        if (!empty($filters['roles'])) {
            $query->where(function($q) use ($filters) {
                foreach ($filters['roles'] as $roleId) {
                    $q->orWhereJsonContains('roles', ['id' => (int)$roleId]);
                }
            });
        }
        $query->orderBy('first_name','asc');
        $sql = $query->toSql();
        $bindings = $query->getBindings();
        // Log pour vérifier la requête SQL générée (à des fins de débogage)
        Log::info('PREPARED_STATMENT', [vsprintf(str_replace('?', '%s', $sql), $bindings)]);
    
        // Retourne les résultats paginés
        return $query->paginate($perPage);
    }
     /**
     * update Met à jour les informations d'un profil
     *
     * @param array
     * @param int
     * @return void
     * @throws ModelNotFoundException Si le profil n'est pas trouvé
     */
    public function update(array $data, int $userId) : void {
        $user = $this->model->findOrFail($userId);
        $user->update($data);
    }
}
