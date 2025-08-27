<?php

namespace App\Repositories;

use App\Exceptions\UserExistException;
use App\Models\User;
use App\Models\VProjectUserNotInCard;
use App\Models\VTaskCardMembersLib;
use App\Models\VUsersWithProfilInProject;
use App\Models\VUsersWithRoles;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UserRepository
{
    protected $model;
    protected $vUsersWithRoles;
    protected $vUsersWithProfilInProject;
    protected $vProjectUserNotInCard;
    protected $vTaskCardMemberLib;

    public function __construct(
        User $model,
        VUsersWithRoles $vUsersWithRoles,
        VUsersWithProfilInProject $vUsersWithProfilInProject,
        VProjectUserNotInCard $vProjectUserNotInCard,
        VTaskCardMembersLib $vTaskCardMemberLib
    ) {
        $this->model = $model;
        $this->vUsersWithRoles = $vUsersWithRoles;
        $this->vUsersWithProfilInProject = $vUsersWithProfilInProject;
        $this->vProjectUserNotInCard = $vProjectUserNotInCard;
        $this->vTaskCardMemberLib = $vTaskCardMemberLib;
    }


    public function findUserInCardByName(string $name, int $cardId) : Collection {
        return $this->vTaskCardMemberLib
            ->where('task_card_id', $cardId)
            ->where(function ($q) use ($name) {
                $q->where('first_name', 'like', '%'.$name.'%')
                  ->orWhere('last_name', 'like', '%'.$name.'%');
            })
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
            ->where(function ($q) use ($name) {
                $q->where('first_name', 'like', '%'.$name.'%')
                  ->orWhere('last_name', 'like', '%'.$name.'%');
            })
            ->get();
    }

    public function findById(int $userId) : User {
        return $this->model->find($userId);
    }

    public function findUsersWithProfilInProjectById(int $userId, int $projectId) : VUsersWithProfilInProject {
        return $this->vUsersWithProfilInProject
            ->where(['id' => $userId, 'project_id' => $projectId])
            ->first();
    }

    public function create(array $data)
    {
        if ($this->findByMail($data['mail']) !== null) {
            throw new UserExistException();
        }
        $data['password'] = isset($data['password']) ? Hash::make($data['password']) : null;
        return $this->model->create($data);
    }

    public function findByMail(string $mail)
    {
        return $this->model->where(['mail' => $mail])->first();
    }

    /** Liste non paginée */
    public function findByProject(int $projectId, ?int $year = null, ?int $month = null): Collection
    {
        $now   = now();
        $year  = $year  ?: (int) $now->year;
        $month = $month ?: (int) $now->month;

        $q = $this->vUsersWithRoles
            ->newQuery()
            ->from('v_users_with_roles as v')
            ->where('v.project_id', $projectId);

    $sfMonth = DB::table('salaire_fixes as s')
        ->select('s.user_id', 's.project_id', DB::raw('MAX(s.id) as id'))
        ->where('s.project_id', $projectId)
        ->whereMonth('s.created_at', $month)
        ->whereYear('s.created_at',  $year)
        ->groupBy('s.user_id', 's.project_id');

    $q->leftJoinSub($sfMonth, 'sf_last', function ($join) {
        $join->on('sf_last.user_id', '=', 'v.id')
             ->on('sf_last.project_id', '=', 'v.project_id');
    })->leftJoin('salaire_fixes as sf', function ($join) {
        $join->on('sf.id', '=', 'sf_last.id');
    });
    
    $rfMonth = DB::table('remunerations_fixes as r')
        ->select('r.user_id', 'r.project_id', 'r.year', 'r.month', DB::raw('MAX(r.id) as id'))
        ->where('r.project_id', $projectId)
        ->where('r.year',  $year)
        ->where('r.month', $month)
        ->groupBy('r.user_id', 'r.project_id', 'r.year', 'r.month');

    $q->leftJoinSub($rfMonth, 'rf_last', function ($join) {
        $join->on('rf_last.user_id', '=', 'v.id')
             ->on('rf_last.project_id', '=', 'v.project_id');
    })->leftJoin('remunerations_fixes as rf', function ($join) {
        $join->on('rf.id', '=', 'rf_last.id');
    });
    
    $q->select([
        'v.*',
        DB::raw('COALESCE(sf.salaire, 0) as salaire'),
        DB::raw('COALESCE(rf.status, 0) as status'),
        DB::raw('rf.id as remuneration_fixe_id'),
        DB::raw('rf.cash_movement_id'),
    ]);

    $q->orderBy('v.first_name', 'asc')->orderBy('v.last_name', 'asc');

    return $q->get();
}



    /** Liste paginée avec filtre */
public function findFilteredAndPaginatedByProject(
    int $projectId,
    array $filters,
    int $perPage = User::USER_PAGINATION
): LengthAwarePaginator {

    $year  = (int)($filters['year'] ?? now()->year);
    $month = (int)($filters['month'] ?? now()->month);

    // Base : tous les membres du projet
    $q = $this->vUsersWithRoles
        ->newQuery()
        ->from('v_users_with_roles as v')
        ->where('v.project_id', $projectId);

    // Filtre par nom
    if (!empty($filters['name'])) {
        $name = trim($filters['name']);
        $q->where(function ($w) use ($name) {
            $w->where('v.first_name', 'like', "%{$name}%")
              ->orWhere('v.last_name', 'like', "%{$name}%");
        });
    }

    // Filtre par profils
    if (!empty($filters['profils']) && is_array($filters['profils'])) {
        $q->whereIn('v.profil_id', $filters['profils']);
    }

    // Filtre par rôles
    if (!empty($filters['roles']) && is_array($filters['roles'])) {
        $q->where(function ($w) use ($filters) {
            foreach ($filters['roles'] as $roleName) {
                $w->orWhere('v.roles', 'like', "%{$roleName}%");
            }
        });
    }

    // Salaire fixe du mois
    $q->leftJoin('salaire_fixes as sf', function ($join) use ($projectId, $year, $month) {
        $join->on('sf.user_id', '=', 'v.id')
             ->where('sf.project_id', '=', $projectId)
             ->whereMonth('sf.created_at', '=', $month)
             ->whereYear('sf.created_at', '=', $year);
    });

    // Rémunération fixe (paiement effectif du mois)
    $q->leftJoin('remunerations_fixes as rf', function ($join) use ($projectId, $year, $month) {
        $join->on('rf.user_id', '=', 'v.id')
             ->where('rf.project_id', '=', $projectId)
             ->where('rf.year', '=', $year)
             ->where('rf.month', '=', $month);
    });

    // Sélection des colonnes
    $q->select([
        'v.*',
        DB::raw('COALESCE(sf.salaire, 0) as salaire'),
        DB::raw('COALESCE(rf.prime, 0) as prime'),
        DB::raw('COALESCE(rf.penalite, 0) as penalite'),
        DB::raw('COALESCE(rf.salaire_total, COALESCE(sf.salaire,0)) as salaire_total'),
        DB::raw('COALESCE(rf.status, 0) as status'),
        DB::raw('rf.id as remuneration_fixe_id'),
        DB::raw('rf.cash_movement_id'),
        DB::raw('rf.created_at as paiement_date')
    ]);

    $q->orderBy('v.first_name', 'asc')->orderBy('v.last_name', 'asc');
         
    return $q->paginate($perPage);
}


    public function update(array $data, int $userId) : void {
        $user = $this->model->findOrFail($userId);
        $user->update($data);
    }
}
