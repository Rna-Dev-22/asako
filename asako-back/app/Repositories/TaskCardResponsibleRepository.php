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

        if ($existing) {
            if ($existing->trashed()) {
                // Restaurer la ligne soft-deleted
                $query->update([
                    'deleted_at' => null,
                    'point'      => $data['point'],       
                    'updated_at' => Carbon::now(),
                ]);
                return $this->model
                    ->where('task_card_id',   $data['task_card_id'])
                    ->where('task_column_id', $data['task_column_id'])
                    ->where('user_id',        $data['user_id'])
                    ->firstOrFail();
            }

            throw new \Exception('Ce membre est déjà assigné à cette carte dans cette colonne.');
        }
        return $this->model->create($data);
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

    public function updatePoint(int $taskCardId, int $userId, int $taskColumnId, int $points): bool
    {
            $rows = $this->model
                ->where('task_card_id', $taskCardId)
                ->where('user_id', $userId)
                ->where('task_column_id', $taskColumnId)
                ->whereNull('deleted_at')
                ->update([
                    'point' => $points,
                    'updated_at' => Carbon::now(),
                ]);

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
    public function findByCardPaginated($projectId, $taskColumnId, $taskCardId, $search = '', $perPage = 5)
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

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

}