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
        $query = \DB::table('task_card_responsible_members')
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
        return \DB::table('task_card_responsible_members')
            ->join('users', 'task_card_responsible_members.user_id', '=', 'users.id')
            ->where('task_card_responsible_members.task_card_id', $cardId)
            ->whereNull('task_card_responsible_members.deleted_at')
            ->groupBy('task_card_responsible_members.user_id', 'users.first_name', 'users.last_name')
            ->select(
                'task_card_responsible_members.user_id',
                'users.first_name',
                'users.last_name',
                \DB::raw('SUM(task_card_responsible_members.point) as total_points')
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
        $subQuery = \DB::table('task_card_responsible_members as tcrm')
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
                \DB::raw('SUM(tcrm.point) as total_points')
            );

        // Requête principale : jointure utilisateurs/profils/roles et points
        $query = \DB::table('users as u')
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
                \DB::raw("GROUP_CONCAT(DISTINCT r.name ORDER BY r.name SEPARATOR ',') as roles"),

                \DB::raw('COALESCE(points.total_points, 0) as total_points')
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

        $totalPointsMois = \DB::table('task_card_responsible_members as tcrm')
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
        $names = \DB::table('users as u')
            ->join('project_user_profils as pup', function ($join) use ($projectId) {
                $join->on('pup.user_id', '=', 'u.id')
                    ->where('pup.project_id', '=', $projectId)
                    ->whereNull('pup.deleted_at');
            })
            ->select(\DB::raw("CONCAT(u.first_name, ' ', u.last_name) as name"))
            ->distinct()
            ->orderBy('name')
            ->pluck('name')
            ->toArray();

        // Profils
        $profils = \DB::table('profils as p')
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
        $roles = \DB::table('roles as r')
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

}