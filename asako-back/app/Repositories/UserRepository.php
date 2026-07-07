<?php

namespace App\Repositories;

use App\Models\User;
use App\Models\ProjectUserRole;
use App\Models\TrainerTraining;
use App\Models\VUsersWithRoles;
use App\Models\VTaskCardMembersLib;
use Illuminate\Support\Facades\Hash;
use App\Models\VProjectUserNotInCard;
use App\Exceptions\UserExistException;
use App\Models\VUsersWithProfilInProject;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UserRepository
{
    protected $model;
    protected $projectUserRole;
    protected $vUsersWithRoles;
    protected $vUsersWithProfilInProject;
    protected $vProjectUserNotInCard;
    protected $vTaskCardMemberLib;

    public function __construct(
        User $model,
        ProjectUserRole $projectUserRole,
        VUsersWithRoles $vUsersWithRoles,
        VUsersWithProfilInProject $vUsersWithProfilInProject,
        VProjectUserNotInCard $vProjectUserNotInCard,
        VTaskCardMembersLib $vTaskCardMemberLib
    ) {
        $this->model = $model;
        $this->projectUserRole = $projectUserRole;
        $this->vUsersWithRoles = $vUsersWithRoles;
        $this->vUsersWithProfilInProject = $vUsersWithProfilInProject;
        $this->vProjectUserNotInCard = $vProjectUserNotInCard;
        $this->vTaskCardMemberLib = $vTaskCardMemberLib;
    }

    public function findUserInCardByName(string $name, int $cardId): Collection
    {
        return $this->vTaskCardMemberLib
            ->where('task_card_id', $cardId)
            ->where(function ($q) use ($name) {
                $q->where('first_name', 'like', '%' . $name . '%')
                    ->orWhere('last_name', 'like', '%' . $name . '%');
            })
            ->get();
    }

    public function findUserInCard(int $cardId): Collection
    {
        return $this->vTaskCardMemberLib
            ->where('task_card_id', $cardId)
            ->get();
    }

    public function findUserInProjectButNotInCardByName(string $name, int $cardId): Collection
    {
        return $this->vProjectUserNotInCard
            ->where('task_card_id', $cardId)
            ->where(function ($q) use ($name) {
                $q->where('first_name', 'like', '%' . $name . '%')
                    ->orWhere('last_name', 'like', '%' . $name . '%');
            })
            ->get();
    }

    public function findById(int $userId): User
    {
        return $this->model->find($userId);
    }

    public function isUserInProject(int $userId, int $projectId): bool
    {
        return $this->vUsersWithProfilInProject
            ->where(['id' => $userId, 'project_id' => $projectId])
            ->exists();
    }

    public function findUsersWithProfilInProjectById(int $userId, int $projectId): VUsersWithProfilInProject
    {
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
        $data['role'] = User::ROLE_ADMIN;
        return $this->model->create($data);
    }

    public function findByMail(string $mail)
    {
        return $this->model->where(['mail' => $mail])->first();
    }

    /** Liste non paginée */
    public function findByProject(int $projectId, ?int $year = null, ?int $month = null): Collection
    {
        Log::info('[UserRepository.findByProject] Début', [
            'projectId' => $projectId,
            'year' => $year,
            'month' => $month
        ]);

        $now   = now();
        $year  = $year  ?: (int) $now->year;
        $month = $month ?: (int) $now->month;

        $q = $this->vUsersWithRoles
            ->newQuery()
            ->from('v_users_with_roles as v')
            ->where('v.project_id', $projectId);

        // Sous-requête pour project_user_roles (1 ligne par user_id)
        $purSub = DB::table('project_user_roles')
            ->select('user_id', 'project_id', 'status', DB::raw('MAX(start_date) as start_date'))
            ->where('project_id', $projectId)
            ->whereNull('deleted_at')
            ->groupBy('user_id', 'project_id', 'status');

        $q->leftJoinSub($purSub, 'pur', function ($join) {
            $join->on('pur.user_id', '=', 'v.id');
        });

        $sfMonth = DB::table('salaire_fixes as s')
            ->select('s.user_id', 's.project_id', DB::raw('MAX(s.id) as id'))
            ->where('s.project_id', $projectId)
            ->whereMonth('s.created_at', $month)
            ->whereYear('s.created_at', $year)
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
            ->where('r.year', $year)
            ->where('r.month', $month)
            ->groupBy('r.user_id', 'r.project_id', 'r.year', 'r.month');

        $q->leftJoinSub($rfMonth, 'rf_last', function ($join) {
            $join->on('rf_last.user_id', '=', 'v.id')
                ->on('rf_last.project_id', '=', 'v.project_id');
        })->leftJoin('remunerations_fixes as rf', function ($join) {
            $join->on('rf.id', '=', 'rf_last.id');
        });

        $q->select([
            'v.id',
            'v.first_name',
            'v.last_name',
            'v.mail',
            'v.contact',
            'v.profil_id',
            'v.profil',
            'pur.start_date',
            'v.project_id',
            DB::raw('CAST(COALESCE(sf.salaire, 0) AS UNSIGNED) as salaire'),
            DB::raw('CAST(COALESCE(pur.status, 1) AS UNSIGNED) as status'),
            DB::raw('CAST(rf.id AS UNSIGNED) as remuneration_fixe_id'),
            DB::raw('CAST(rf.cash_movement_id AS UNSIGNED) as cash_movement_id'),
        ]);

        // Ajout de ce GROUP BY pour éviter les doublons
        $q->groupBy([
            'v.id',
            'v.first_name',
            'v.last_name',
            'v.mail',
            'v.contact',
            'v.profil_id',
            'v.profil',
            'pur.start_date',
            'v.project_id',
            'sf.salaire',
            'pur.status',
            'rf.id',
            'rf.cash_movement_id'
        ]);

        $q->orderBy('v.first_name', 'asc')->orderBy('v.last_name', 'asc');

        $users = $q->get();

        Log::info('[UserRepository.findByProject] Résultat', [
            'count' => $users->count(),
            'ids' => $users->pluck('id')->toArray()
        ]);

        $userIds = $users->pluck('id')->unique()->toArray();

        $rolesData = DB::table('project_user_roles as pur')
            ->join('roles as r', 'r.id', '=', 'pur.role_id')
            ->where('pur.project_id', $projectId)
            ->whereIn('pur.user_id', $userIds)
            ->whereNull('pur.deleted_at')
            ->select('pur.user_id', 'r.id as role_id', 'r.name as role_name')
            ->get()
            ->groupBy('user_id');

        foreach ($users as $user) {
            $userRoles = $rolesData->get($user->id, collect());
            $user->roles = $userRoles->map(function ($role) {
                return (object)[
                    'id' => $role->role_id,
                    'name' => $role->role_name
                ];
            })->values();
        }

        return $users;
    }

    /** Liste paginée avec filtre */
    public function findFilteredAndPaginatedByProject(
        int $projectId,
        array $filters,
        int $perPage = User::USER_PAGINATION
    ): LengthAwarePaginator {

        Log::info('[UserRepository.findFilteredAndPaginatedByProject] Début', [
            'projectId' => $projectId,
            'filters' => $filters,
            'perPage' => $perPage
        ]);

        $year  = (int)($filters['year'] ?? now()->year);
        $month = (int)($filters['month'] ?? now()->month);

        $q = $this->vUsersWithRoles
            ->newQuery()
            ->from('v_users_with_roles as v')
            ->where('v.project_id', $projectId);

        // Sous-requête pour project_user_roles (1 ligne par user_id)
        $purSub = DB::table('project_user_roles')
            ->select('user_id', 'project_id', 'status', DB::raw('MAX(start_date) as start_date'))
            ->where('project_id', $projectId)
            ->whereNull('deleted_at')
            ->groupBy('user_id', 'project_id', 'status');

        $q->leftJoinSub($purSub, 'pur', function ($join) {
            $join->on('pur.user_id', '=', 'v.id');
        });

        if (!empty($filters['name'])) {
            $name = trim($filters['name']);
            $q->where(function ($w) use ($name) {
                $w->where('v.first_name', 'like', "%{$name}%")
                    ->orWhere('v.last_name', 'like', "%{$name}%");
            });
        }

        if (!empty($filters['profils']) && is_array($filters['profils'])) {
            $q->whereIn('v.profil_id', $filters['profils']);
        }

        if (!empty($filters['roles']) && is_array($filters['roles'])) {
            $q->where(function ($w) use ($filters) {
                foreach ($filters['roles'] as $roleName) {
                    $w->orWhere('v.roles', 'like', "%{$roleName}%");
                }
            });
        }

        if (isset($filters['status']) && $filters['status'] !== '' && $filters['status'] !== null) {
            $status = $filters['status'];
            if ($status === 'active') $status = 1;
            if ($status === 'inactive') $status = 0;
            $q->whereRaw('COALESCE(pur.status, 1) = ?', [(int)$status]);
        }

        // Sous-requête salaire fixe
        $sfMonth = DB::table('salaire_fixes as s')
            ->select('s.user_id', 's.project_id', DB::raw('MAX(s.id) as id'))
            ->where('s.project_id', $projectId)
            ->whereMonth('s.created_at', '=', $month)
            ->whereYear('s.created_at', '=', $year)
            ->groupBy('s.user_id', 's.project_id');

        $q->leftJoinSub($sfMonth, 'sf_last', function ($join) {
            $join->on('sf_last.user_id', '=', 'v.id')
                ->on('sf_last.project_id', '=', 'v.project_id');
        })->leftJoin('salaire_fixes as sf', function ($join) {
            $join->on('sf.id', '=', 'sf_last.id');
        });

        // Sous-requête rémunération fixe
        $rfMonth = DB::table('remunerations_fixes as r')
            ->select('r.user_id', 'r.project_id', 'r.year', 'r.month', DB::raw('MAX(r.id) as id'))
            ->where('r.project_id', $projectId)
            ->where('r.year', '=', $year)
            ->where('r.month', '=', $month)
            ->groupBy('r.user_id', 'r.project_id', 'r.year', 'r.month');

        $q->leftJoinSub($rfMonth, 'rf_last', function ($join) {
            $join->on('rf_last.user_id', '=', 'v.id')
                ->on('rf_last.project_id', '=', 'v.project_id');
        })->leftJoin('remunerations_fixes as rf', function ($join) {
            $join->on('rf.id', '=', 'rf_last.id');
        });

        $q->select([
            'v.id',
            'v.first_name',
            'v.last_name',
            'v.mail',
            'v.contact',
            'v.profil_id',
            'v.profil',
            'v.project_id',
            'pur.start_date',
            DB::raw('COALESCE(sf.salaire, 0) as salaire'),
            DB::raw('COALESCE(rf.prime, 0) as prime'),
            DB::raw('COALESCE(rf.penalite, 0) as penalite'),
            DB::raw('COALESCE(rf.salaire_total, COALESCE(sf.salaire, 0)) as salaire_total'),
            DB::raw('COALESCE(pur.status, 1) as status'),
            DB::raw('rf.id as remuneration_fixe_id'),
            DB::raw('rf.cash_movement_id'),
            DB::raw('rf.created_at as paiement_date'),
        ]);

        // GROUP BY complet pour éviter les doublons et l'erreur ONLY_FULL_GROUP_BY
        $q->groupBy([
            'v.id',
            'v.first_name',
            'v.last_name',
            'v.mail',
            'v.contact',
            'v.profil_id',
            'v.profil',
            'v.project_id',
            'pur.start_date',
            'sf.salaire',
            'rf.prime',
            'rf.penalite',
            'rf.salaire_total',
            'pur.status',
            'rf.id',
            'rf.cash_movement_id',
            'rf.created_at'
        ]);

        $q->orderBy('v.first_name', 'asc')->orderBy('v.last_name', 'asc');

        $paginated = $q->paginate($perPage);

        Log::info('[UserRepository.findFilteredAndPaginatedByProject] Résultat paginé', [
            'total' => $paginated->total(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'count' => $paginated->count(),
            'per_page' => $paginated->perPage(),
            'ids' => $paginated->pluck('id')->toArray()
        ]);

        // Rôles chargés séparément après pagination
        $userIds = $paginated->pluck('id')->unique()->toArray();

        if (!empty($userIds)) {
            $rolesData = DB::table('project_user_roles as pur')
                ->join('roles as r', 'r.id', '=', 'pur.role_id')
                ->where('pur.project_id', $projectId)
                ->whereIn('pur.user_id', $userIds)
                ->whereNull('pur.deleted_at')
                ->select('pur.user_id', 'r.id as role_id', 'r.name as role_name')
                ->get()
                ->groupBy('user_id');

            foreach ($paginated as $user) {
                $userRoles = $rolesData->get($user->id, collect());
                $user->roles = $userRoles->map(function ($role) {
                    return (object)[
                        'id' => $role->role_id,
                        'name' => $role->role_name
                    ];
                })->values();
            }
        }

        Log::info('[UserRepository.findFilteredAndPaginatedByProject] Terminé', [
            'total_final' => $paginated->total()
        ]);

        return $paginated;
    }

    /**
     * Récupère le profil actuel d'un utilisateur dans un projet
     */
    public function getCurrentProfilIdInProject(int $userId, int $projectId): ?int
    {
        return DB::table('project_user_profils')
            ->where('user_id', $userId)
            ->where('project_id', $projectId)
            ->whereNull('deleted_at')
            ->value('profil_id');
    }

    /**
     * Récupère le statut actuel d'un utilisateur dans un projet
     */
    public function getCurrentStatusInProject(int $userId, int $projectId): ?int
    {
        return DB::table('project_user_roles')
            ->where('user_id', $userId)
            ->where('project_id', $projectId)
            ->whereNull('deleted_at')
            ->value('status');
    }

    /**
     * Récupère l'utilisateur avec ses relations chargées pour un projet
     */
    public function findByIdWithProjectRelations(int $userId, int $projectId): ?User
    {
        $user = $this->findById($userId);

        if (!$user) {
            return null;
        }

        $user->load(['roles' => function ($query) use ($projectId) {
            $query->wherePivot('project_id', $projectId)
                ->wherePivotNull('deleted_at');
        }]);

        return $user;
    }

    /**
     * Met à jour l'utilisateur et le status du membre dans le projet si fourni
     */
    public function update(array $data, int $userId, int $projectId): void
    {
        $user = $this->model->findOrFail($userId);

        $userFields = [];
        foreach (['first_name', 'last_name', 'mail', 'password', 'contact', 'fcm_token'] as $k) {
            if (array_key_exists($k, $data)) {
                $userFields[$k] = $data[$k];
            }
        }

        if (!empty($userFields)) {
            if (isset($userFields['password'])) {
                $userFields['password'] = Hash::make($userFields['password']);
            }
            $user->update($userFields);
        }

        if (array_key_exists('status', $data)) {
            $this->projectUserRole
                ->newQuery()
                ->where('user_id', $userId)
                ->where('project_id', $projectId)
                ->update([
                    'status' => (int) $data['status'],
                    'start_date' => $data['start_date'],
                ]);
        }

        if (array_key_exists('profil_id', $data)) {
            $profilId = $data['profil_id'] ? (int)$data['profil_id'] : null;

            if ($profilId) {
                DB::table('project_user_profils')
                    ->updateOrInsert(
                        [
                            'user_id' => $userId,
                            'project_id' => $projectId,
                        ],
                        [
                            'profil_id' => $profilId,
                            'deleted_at' => null
                        ]
                    );
            } else {
                DB::table('project_user_profils')
                    ->where('user_id', $userId)
                    ->where('project_id', $projectId)
                    ->update(['deleted_at' => now()]);
            }
        }

        if (array_key_exists('roles', $data) && is_array($data['roles'])) {
            $this->projectUserRole
                ->newQuery()
                ->where('user_id', $userId)
                ->where('project_id', $projectId)
                ->update(['deleted_at' => now()]);

            foreach ($data['roles'] as $roleId) {
                DB::table('project_user_roles')
                    ->updateOrInsert(
                        [
                            'user_id' => $userId,
                            'project_id' => $projectId,
                            'role_id' => (int)$roleId,
                        ],
                        [
                            'status' => array_key_exists('status', $data) ? (int)$data['status'] : 1,
                            'start_date' => DB::raw('COALESCE(start_date, CURDATE())'),
                            'deleted_at' => null
                        ]
                    );
            }
        }
    }

    public function findTrainersInProject(int $projectId, ?string $name = null): Collection
    {
        $q = $this->model->newQuery()
            ->whereHas('roles', function ($r) use ($projectId) {
                $r->where('roles.id', 5)
                    ->where('project_user_roles.project_id', $projectId)
                    ->whereNull('project_user_roles.deleted_at');
            });

        if ($name) {
            $name = trim($name);
            $q->where(function ($w) use ($name) {
                $w->where('first_name', 'like', "%{$name}%")
                    ->orWhere('last_name', 'like', "%{$name}%");
            });
        }

        return $q->orderBy('first_name')->orderBy('last_name')->get();
    }

    public function findTrainersInTraining(int $trainingId): Collection
    {
        return $this->model->whereHas('trainingsAsTrainer', function ($q) use ($trainingId) {
            $q->where('training.id', $trainingId);
        })->orderBy('first_name')->orderBy('last_name')->get();
    }

    public function findTrainersInProjectNotInTraining(int $projectId, int $trainingId, ?string $name = null): Collection
    {
        $q = $this->model->newQuery()
            ->whereHas('roles', function ($r) use ($projectId) {
                $r->where('roles.id', 5)
                    ->where('project_user_roles.project_id', $projectId)
                    ->whereNull('project_user_roles.deleted_at');
            })
            ->whereDoesntHave('trainingsAsTrainer', function ($t) use ($trainingId) {
                $t->where('training.id', $trainingId)
                    ->whereNull('trainer_training.deleted_at');
            });

        if ($name) {
            $name = trim($name);
            $q->where(function ($w) use ($name) {
                $w->where('first_name', 'like', "%{$name}%")
                    ->orWhere('last_name', 'like', "%{$name}%");
            });
        }

        return $q->orderBy('first_name')->orderBy('last_name')->get();
    }

    public function softSyncTrainingsForTrainer(int $userId, array $trainingIds): void
    {
        DB::transaction(function () use ($userId, $trainingIds) {
            $current = TrainerTraining::where('user_id', $userId)
                ->whereNull('deleted_at')
                ->pluck('training_id')->all();

            $toDetach = array_diff($current, $trainingIds);
            $toAttachOrRestore = array_diff($trainingIds, $current);

            if (!empty($toDetach)) {
                TrainerTraining::where('user_id', $userId)
                    ->whereIn('training_id', $toDetach)
                    ->delete();
            }

            foreach ($toAttachOrRestore as $tid) {
                $restored = TrainerTraining::withTrashed()
                    ->where('user_id', $userId)
                    ->where('training_id', $tid)
                    ->whereNotNull('deleted_at')
                    ->update(['deleted_at' => null]);

                if (!$restored) {
                    TrainerTraining::create([
                        'user_id'     => $userId,
                        'training_id' => $tid,
                    ]);
                }
            }
        });
    }

    public function searchUsers(string $query)
    {
        return User::where('first_name', 'like', "%{$query}%")
            ->orWhere('last_name', 'like', "%{$query}%")
            ->orWhere('contact', 'like', "%{$query}%")
            ->get();
    }

    public function getAllUsers()
    {
        return User::all();
    }
}