<?php

namespace App\Repositories;

use App\Models\TaskCardResponsibleMember;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class TaskCardResponsibleRepository
{
    protected $model;

    public function __construct(TaskCardResponsibleMember $model)
    {
        $this->model = $model;
    }


    public function createOrRestore(array $data): TaskCardResponsibleMember
    {
        // Recherche y compris soft deleted
        $query = $this->model->withTrashed()
            ->where('task_card_id',   $data['task_card_id'])
            ->where('task_column_id', $data['task_column_id'])
            ->where('user_id',        $data['user_id']);

        $existing = $query->first();
        
        $createdAt = isset($data['created_at'])
            ? (strlen($data['created_at']) === 10
                ? Carbon::parse($data['created_at'])->setTimeFromTimeString(now()->format('H:i:s'))
                : Carbon::parse($data['created_at']))
            : now();

        $updatedAt = $data['updated_at'] ?? now();

        if ($existing) {
            if ($existing->trashed()) {
                // Restaurer la ligne soft-deleted
                $query->update([
                    'deleted_at' => null,
                    'point'      => $data['point'],
                    'created_at' => $createdAt,
                    'updated_at' => $updatedAt,
                ]);
                return $this->model
                    ->where('task_card_id',   $data['task_card_id'])
                    ->where('task_column_id', $data['task_column_id'])
                    ->where('user_id',        $data['user_id'])
                    ->firstOrFail();
            }
      throw new \Exception('Ce membre est déjà assigné à cette carte dans cette colonne.');
    }

        // Création simple
        return $this->model->create([
            'task_card_id'   => $data['task_card_id'],
            'task_column_id' => $data['task_column_id'],
            'user_id'        => $data['user_id'],
            'point'          => $data['point'],
            'created_at'     => $createdAt,
            'updated_at'     => $updatedAt,
        ]);
    }
    
    public function findByTaskCardId(int $cardId): Collection
    {
        return $this->model
            ->with('user')
            ->where('task_card_id', $cardId)
            ->get();
    }

   
    public function findByCardDetails(int $projectId, int $columnId, int $cardId): Collection
    {
        // Filtrer uniquement sur columnId et cardId, pas sur project_id
        return $this->model
            ->with(['user', 'taskColumn'])
            ->where('task_card_id', $cardId)
            ->get();
    }

 
    public function updateColumnForCard(int $cardId, int $newColumnId): int
    {
        return $this->model
            ->where('task_card_id', $cardId)
            ->update(['task_column_id' => $newColumnId]);
    }


    public function deleteResponsible(int $taskCardId, int $userId, int $taskColumnId): bool
    {
        $rows = $this->model
            ->where('task_card_id', $taskCardId)
            ->where('user_id', $userId)
            ->where('task_column_id', $taskColumnId)
            ->update(['deleted_at' => now()]);

        return $rows > 0;
    }

    public function updatePoint(int $taskCardId, int $userId, int $taskColumnId, int $points, ?Carbon $createdAt = null): bool
    {
        $data = [
            'point' => $points,
            'updated_at' => Carbon::now(),
        ];

        if ($createdAt) {
            $data['created_at'] = $createdAt;
        }

            $rows = $this->model
                ->where('task_card_id', $taskCardId)
                ->where('user_id', $userId)
                ->where('task_column_id', $taskColumnId)
                ->whereNull('deleted_at')
                ->update($data);

       return $rows > 0;
    }
  public function searchResponsibleMembers($projectId, $columnId, $cardId, $search, $column)
    {
        $query = DB::table('task_card_responsible_members')
            ->join('users', 'task_card_responsible_members.user_id', '=', 'users.id')
            ->join('task_columns', 'task_card_responsible_members.task_column_id', '=', 'task_columns.id')
            ->where('task_card_responsible_members.task_card_id', $cardId)
            ->whereNull('task_card_responsible_members.deleted_at');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('users.first_name', 'like', "%{$search}%")
                ->orWhere('users.last_name', 'like', "%{$search}%")
                ->orWhere('task_columns.title', 'like', "%{$search}%");
            });
        }

        return $query
            ->select(
                'task_card_responsible_members.*',
                'users.first_name',
                'users.last_name',
                'task_columns.title as column_title'
            )
            ->orderByDesc('task_card_responsible_members.created_at')
            ->get();
    }

    //recuperation des points par responsable
   public function getPointsByResponsible($cardId)
    {
        return DB::table('task_card_responsible_members')
            ->join('users', 'task_card_responsible_members.user_id', '=', 'users.id')
            ->where('task_card_responsible_members.task_card_id', $cardId)
            ->whereNull('task_card_responsible_members.deleted_at')
            ->groupBy('task_card_responsible_members.user_id', 'users.first_name', 'users.last_name')
            ->select(
                'task_card_responsible_members.user_id',
                'users.first_name',
                'users.last_name',
                DB::raw('SUM(task_card_responsible_members.point) as total_points')
            )
            ->get();
    }

    //pagination des responsables par carte
    public function findByCardPaginated($projectId, $taskColumnId, $taskCardId, $search = '', $perPage = 5, $filters = [])
    {
        $query = $this->model
            ->with(['user', 'taskColumn'])
            ->where('task_card_id', $taskCardId)
            ->whereHas('taskColumn', function ($q) use ($projectId) {
                $q->where('project_id', $projectId);
            });

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($subQ) use ($search) {
                    $subQ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%");
                })
                ->orWhereHas('taskColumn', function ($subQ) use ($search) {
                    $subQ->where('title', 'like', "%{$search}%");
                });
            });
        }

        if (!empty($filters['responsible_id'])) {
            $query->where('user_id', $filters['responsible_id']);
        }

        if (!empty($filters['column_id'])) {
            $query->where('task_column_id', $filters['column_id']);
        }

        if (!empty($filters['min_points'])) {
            $query->where('point', '>=', $filters['min_points']);
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    public function getRemunerationsByProjectPaginated(
        $projectId,
        $perPage = 5,
        $page = 1,
        $filters = [],
        $year = null,
        $month = null
    ) {
        $year = $year ?? date('Y');
        $month = $month ?? date('m');

        // Sous-requête pour calculer les points par user pour ce mois/année
        $subQuery = DB::table('task_card_responsible_members as tcrm')
            ->join('task_cards as tc', 'tcrm.task_card_id', '=', 'tc.id')
            ->join('task_columns as tcol', 'tc.task_column_id', '=', 'tcol.id')
            ->where('tcol.project_id', $projectId)
            ->whereNull('tcrm.deleted_at')
            ->whereNull('tc.deleted_at')
            ->whereNull('tcol.deleted_at')
            ->whereYear('tcrm.created_at', $year)
            ->whereMonth('tcrm.created_at', $month)
            ->groupBy('tcrm.user_id')
            ->select(
                'tcrm.user_id',
                DB::raw('SUM(tcrm.point) as total_points')
            );

        // Requête principale : jointure utilisateurs/profils/roles et points
        $query = DB::table('users as u')
            ->join('project_user_profils as pup', function ($join) use ($projectId) {
                $join->on('pup.user_id', '=', 'u.id')
                    ->where('pup.project_id', '=', $projectId)
                    ->whereNull('pup.deleted_at');
            })
            ->join('profils as p', 'pup.profil_id', '=', 'p.id')
            ->leftJoinSub($subQuery, 'points', function ($join) {
                $join->on('points.user_id', '=', 'u.id');
            })
            ->join('project_user_roles as pur', function ($join) use ($projectId) {
                $join->on('pur.user_id', '=', 'u.id')
                    ->where('pur.project_id', '=', $projectId)
                    ->whereNull('pur.deleted_at');
            })
            ->join('roles as r', 'pur.role_id', '=', 'r.id')
            ->select(
                'u.id as user_id',
                'u.first_name',
                'u.last_name',
                'p.name as profil',
                DB::raw("GROUP_CONCAT(DISTINCT r.name ORDER BY r.name SEPARATOR ',') as roles"),

                DB::raw('COALESCE(points.total_points, 0) as total_points')
            )
            ->groupBy('u.id', 'u.first_name', 'u.last_name', 'p.name', 'points.total_points')
            ->having('total_points', '>', 0)
            ->orderByDesc('total_points');

        // FILTRES
        if (!empty($filters['name'])) {
            $query->where(function($q) use ($filters) {
                $q->where('u.first_name', 'like', '%'.$filters['name'].'%')
                ->orWhere('u.last_name', 'like', '%'.$filters['name'].'%')
                ->orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) LIKE ?", ['%'.$filters['name'].'%']);
            });
        }
        if (!empty($filters['profil']) && $filters['profil'] !== 'Tous') {
            $query->where('p.name', $filters['profil']);
        }
        if (!empty($filters['role']) && $filters['role'] !== 'Tous') {
            $query->havingRaw("FIND_IN_SET(?, roles)", [$filters['role']]);
        }

        $pagination = $query->paginate($perPage, ['*'], 'page', $page);

        $totalPointsMois = DB::table('task_card_responsible_members as tcrm')
            ->join('task_cards as tc', 'tcrm.task_card_id', '=', 'tc.id')
            ->join('task_columns as tcol', 'tc.task_column_id', '=', 'tcol.id')
            ->where('tcol.project_id', $projectId)
            ->whereNull('tcrm.deleted_at')
            ->whereNull('tc.deleted_at')
            ->whereNull('tcol.deleted_at')
            ->whereYear('tcrm.created_at', $year)
            ->whereMonth('tcrm.created_at', $month)
            ->sum('tcrm.point');

        return [
            'data' => $pagination->items(),
            'current_page' => $pagination->currentPage(),
            'last_page' => $pagination->lastPage(),
            'per_page' => $pagination->perPage(),
            'total' => $pagination->total(),
            'total_points_mois' => $totalPointsMois
        ];
    }


    // Récupération des options de filtre pour la rémunération
    public function getRemunerationFilterOptions($projectId)
    {
        // Noms (concaténer prénom + nom
        $names = DB::table('users as u')
            ->join('project_user_profils as pup', function ($join) use ($projectId) {
                $join->on('pup.user_id', '=', 'u.id')
                    ->where('pup.project_id', '=', $projectId)
                    ->whereNull('pup.deleted_at');
            })
            ->select(DB::raw("CONCAT(u.first_name, ' ', u.last_name) as name"))
            ->distinct()
            ->orderBy('name')
            ->pluck('name')
            ->toArray();

        // Profils
        $profils = DB::table('profils as p')
            ->join('project_user_profils as pup', function ($join) use ($projectId) {
                $join->on('pup.profil_id', '=', 'p.id')
                    ->where('pup.project_id', '=', $projectId)
                    ->whereNull('pup.deleted_at');
            })
            ->select('p.name')
            ->distinct()
            ->orderBy('p.name')
            ->pluck('name')
            ->toArray();

        // Rôles
        $roles = DB::table('roles as r')
            ->join('project_user_roles as pur', function ($join) use ($projectId) {
                $join->on('pur.role_id', '=', 'r.id')
                    ->where('pur.project_id', '=', $projectId)
                    ->whereNull('pur.deleted_at');
            })
            ->select('r.name')
            ->distinct()
            ->orderBy('r.name')
            ->pluck('name')
            ->toArray();

        return [
            'names' => $names,
            'profils' => $profils,
            'roles' => $roles
        ];
    }

    public function getMemberTaskHistoryPaginated(
        int $projectId,
        int $userId,
        int $perPage = 10,
        int $page = 1,
        array $filters = []
    ) {

        $query = DB::table('task_card_responsible_members as tcrm')
            ->join('task_cards as tc', 'tcrm.task_card_id', '=', 'tc.id')
            ->join('task_columns as tcol', 'tcrm.task_column_id', '=', 'tcol.id')
            ->where('tcol.project_id', $projectId)
            ->where('tcrm.user_id', $userId)
            ->whereNull('tcrm.deleted_at')
            ->whereNull('tc.deleted_at')
            ->whereNull('tcol.deleted_at');

        // FILTRE PAR ANNÉE
        if (!empty($filters['year'])) {
            $query->whereYear('tcrm.created_at', $filters['year']);
        }

        // FILTRE PAR MOIS
        if (!empty($filters['month'])) {
            $query->whereMonth('tcrm.created_at', $filters['month']);
        }

        // FILTRE PAR PLAGE DE DATES
        if (!empty($filters['start_date'])) {
            $query->whereDate('tcrm.created_at', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('tcrm.created_at', '<=', $filters['end_date']);
        }

        // FILTRE PAR STATUT (done/not_done)
        if (!empty($filters['status'])) {
            if ($filters['status'] === 'done') {
                $query->where('tc.done', 1);
            } elseif ($filters['status'] === 'not_done') {
                $query->where('tc.done', 0);
            }
        }

        // FILTRES D'ÉCHÉANCE - VERSION CORRIGÉE
        $today = now()->startOfDay();
        $hasDateFilter = false;

        // Vérifier si au moins un filtre d'échéance est actif
        $dueDateFiltersActive = (
            (!empty($filters['is_late']) && $filters['is_late'] === 'true') ||
            (!empty($filters['due_today']) && $filters['due_today'] === 'true') ||
            (!empty($filters['due_this_week']) && $filters['due_this_week'] === 'true') ||
            (!empty($filters['has_no_due_date']) && $filters['has_no_due_date'] === 'true')
        );

        if ($dueDateFiltersActive) {
            $query->where(function ($q) use ($filters, $today) {
                // En retard - tâches non terminées avec échéance passée
                if (!empty($filters['is_late']) && $filters['is_late'] === 'true') {
                    $q->orWhere(function ($subQ) use ($today) {
                        $subQ->where('tc.done', 0)
                            ->whereNotNull('tc.due_datetime')
                            ->whereDate('tc.due_datetime', '<', $today);
                    });
                }

                // Échéance aujourd'hui - tâches non terminées échéant aujourd'hui
                if (!empty($filters['due_today']) && $filters['due_today'] === 'true') {
                    $q->orWhere(function ($subQ) use ($today) {
                        $subQ->where('tc.done', 0)
                            ->whereDate('tc.due_datetime', '=', $today);
                    });
                }

                // Échéance cette semaine - tâches non terminées échéant cette semaine
                if (!empty($filters['due_this_week']) && $filters['due_this_week'] === 'true') {
                    $endOfWeek = now()->endOfWeek();
                    $q->orWhere(function ($subQ) use ($today, $endOfWeek) {
                        $subQ->where('tc.done', 0)
                            ->whereDate('tc.due_datetime', '>=', $today)
                            ->whereDate('tc.due_datetime', '<=', $endOfWeek);
                    });
                }

                // Pas de date d'échéance - tâches sans date d'échéance (terminées ou non)
                if (!empty($filters['has_no_due_date']) && $filters['has_no_due_date'] === 'true') {
                    $q->orWhereNull('tc.due_datetime');
                }
            });
        }

        $query->select(
            'tc.id as task_card_id',
            'tc.name as task_name',
            'tc.description as task_description',
            'tc.start_date',
            'tc.due_datetime',
            'tc.done',
            'tcol.id as column_id',
            'tcol.title as column_title',
            'tcrm.point',
            'tcrm.created_at as assigned_at',
            'tcrm.updated_at as updated_at'
        )
            ->orderByDesc('tcrm.created_at');

        $pagination = $query->paginate($perPage, ['*'], 'page', $page);

        // CALCUL DU TOTAL DES POINTS avec les mêmes filtres
        $totalPointsQuery = DB::table('task_card_responsible_members as tcrm')
            ->join('task_cards as tc', 'tcrm.task_card_id', '=', 'tc.id')
            ->join('task_columns as tcol', 'tcrm.task_column_id', '=', 'tcol.id')
            ->where('tcol.project_id', $projectId)
            ->where('tcrm.user_id', $userId)
            ->whereNull('tcrm.deleted_at')
            ->whereNull('tc.deleted_at')
            ->whereNull('tcol.deleted_at');

        // Appliquer les mêmes filtres de période
        if (!empty($filters['year'])) {
            $totalPointsQuery->whereYear('tcrm.created_at', $filters['year']);
        }
        if (!empty($filters['month'])) {
            $totalPointsQuery->whereMonth('tcrm.created_at', $filters['month']);
        }
        if (!empty($filters['start_date'])) {
            $totalPointsQuery->whereDate('tcrm.created_at', '>=', $filters['start_date']);
        }
        if (!empty($filters['end_date'])) {
            $totalPointsQuery->whereDate('tcrm.created_at', '<=', $filters['end_date']);
        }

        // Appliquer le filtre de statut
        if (!empty($filters['status'])) {
            if ($filters['status'] === 'done') {
                $totalPointsQuery->where('tc.done', 1);
            } elseif ($filters['status'] === 'not_done') {
                $totalPointsQuery->where('tc.done', 0);
            }
        }

        // Appliquer les filtres d'échéance
        if ($dueDateFiltersActive) {
            $totalPointsQuery->where(function ($q) use ($filters, $today) {
                if (!empty($filters['is_late']) && $filters['is_late'] === 'true') {
                    $q->orWhere(function ($subQ) use ($today) {
                        $subQ->where('tc.done', 0)
                            ->whereNotNull('tc.due_datetime')
                            ->whereDate('tc.due_datetime', '<', $today);
                    });
                }

                if (!empty($filters['due_today']) && $filters['due_today'] === 'true') {
                    $q->orWhere(function ($subQ) use ($today) {
                        $subQ->where('tc.done', 0)
                            ->whereDate('tc.due_datetime', '=', $today);
                    });
                }

                if (!empty($filters['due_this_week']) && $filters['due_this_week'] === 'true') {
                    $endOfWeek = now()->endOfWeek();
                    $q->orWhere(function ($subQ) use ($today, $endOfWeek) {
                        $subQ->where('tc.done', 0)
                            ->whereDate('tc.due_datetime', '>=', $today)
                            ->whereDate('tc.due_datetime', '<=', $endOfWeek);
                    });
                }

                if (!empty($filters['has_no_due_date']) && $filters['has_no_due_date'] === 'true') {
                    $q->orWhereNull('tc.due_datetime');
                }
            });
        }

        $totalPoints = $totalPointsQuery->sum('tcrm.point');

        return [
            'data' => $pagination->items(),
            'current_page' => $pagination->currentPage(),
            'last_page' => $pagination->lastPage(),
            'per_page' => $pagination->perPage(),
            'total' => $pagination->total(),
            'total_points_period' => $totalPoints ?? 0
        ];
    }
}