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
    public function findByProject(int $projectId, ?int $year = null, ?int $month = null) : Collection {
        $now = now();
        $year  = $year  ?: (int) $now->year;
        $month = $month ?: (int) $now->month;

        $isCurrentPeriod = ($year === (int)$now->year) && ($month === (int)$now->month);

        $q = $this->vUsersWithRoles
            ->newQuery()
            ->from('v_users_with_roles as v')
            ->where('v.project_id', $projectId);

        $q->leftJoin('salaire_fixes as sf', function ($join) use ($projectId) {
            $join->on('sf.user_id', '=', 'v.id')
                 ->where('sf.project_id', '=', $projectId);
        });

        if ($isCurrentPeriod) {
            // Mois actuel → tous les membres
            $q->select([
                'v.*',
                DB::raw('COALESCE(sf.salaire, 0) as salaire'),
                DB::raw('0 as prime'),
                DB::raw('0 as penalite'),
                DB::raw('0 as status'),
                DB::raw('NULL as remuneration_fixe_id'),
                DB::raw('NULL as cash_movement_id'),
                DB::raw('COALESCE(sf.salaire, 0) as salaire_total'),
            ]);
        } else {
            // Mois passés/futurs → on récupère tous les paiements liés (sans filtrer date ici)
            $paidSub = DB::table('remunerations_fixes as rf')
                ->join('cash_movements as cm', 'cm.id', '=', 'rf.cash_movement_id')
                ->select(
                    'rf.id',
                    'rf.user_id',
                    'rf.project_id',
                    'rf.salaire',
                    'rf.prime',
                    'rf.penalite',
                    'rf.salaire_total',
                    'rf.status',
                    'rf.cash_movement_id',
                    DB::raw('cm.movement_date as movement_date')
                )
                ->whereNull('cm.deleted_at');

            $q->leftJoinSub($paidSub, 'paid', function ($join) use ($projectId) {
                $join->on('paid.user_id', '=', 'v.id')
                     ->where('paid.project_id', '=', $projectId);
            });

            $q->select([
                'v.*',
                DB::raw('CASE WHEN paid.id IS NOT NULL 
                            THEN paid.salaire 
                            ELSE COALESCE(sf.salaire,0) END as salaire'),
                DB::raw('COALESCE(paid.prime, 0) as prime'),
                DB::raw('COALESCE(paid.penalite, 0) as penalite'),
                DB::raw('COALESCE(paid.status, 0) as status'),
                DB::raw('paid.id as remuneration_fixe_id'),
                DB::raw('paid.cash_movement_id'),
                DB::raw('CASE WHEN paid.id IS NOT NULL 
                            THEN paid.salaire_total 
                            ELSE COALESCE(sf.salaire,0) END 
                            + COALESCE(paid.prime,0) - COALESCE(paid.penalite,0) 
                            as salaire_total'),
            ]);
        }

        $q->orderBy('v.first_name','asc');
        return $q->get();
    }

    /** Liste paginée avec filtre */
   public function findFilteredAndPaginatedByProject(
    int $projectId,
    array $filters,
    int $perPage = User::USER_PAGINATION
): LengthAwarePaginator {

    // Base : tous les membres du projet
    $q = $this->vUsersWithRoles
        ->newQuery()
        ->from('v_users_with_roles as v')
        ->where('v.project_id', $projectId);

    // Rattacher le salaire fixe si existe pour les membre du project
    $q->leftJoin('salaire_fixes as sf', function ($join) use ($projectId, $filters) {
        $join->on('sf.user_id', '=', 'v.id')
             ->where('sf.project_id', '=', $projectId)
             ->whereRaw('MONTH(sf.created_at) = ?', [$filters['month'] ?? now()->month ])
             ->whereRaw('YEAR(sf.created_at) = ?', [$filters['year'] ?? now()->year]);
    });

    // Sélection des colonnes
    $q->select([
        'v.*',
        DB::raw('COALESCE(sf.salaire, 0) as salaire'),
        DB::raw('0 as prime'),
        DB::raw('0 as penalite'),
        DB::raw('0 as status'),
        DB::raw('NULL as remuneration_fixe_id'),
        DB::raw('NULL as cash_movement_id'),
        DB::raw('COALESCE(sf.salaire, 0) as salaire_total'),
    ]);
    
    $q->orderBy('v.first_name', 'asc');

    // Retour paginé
    $members = $q->paginate($perPage);
    return $q->paginate($perPage);
}


    public function update(array $data, int $userId) : void {
        $user = $this->model->findOrFail($userId);
        $user->update($data);
    }
}
