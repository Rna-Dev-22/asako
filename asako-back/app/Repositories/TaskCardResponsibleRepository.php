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
            // ->where('task_column_id', $columnId)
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
        \Log::info("Suppression soft (strat2) responsable", [
            'task_card_id' => $taskCardId,
            'user_id'      => $userId,
            'column_id' => $taskColumnId
        ]);

        $rows = $this->model
            ->where('task_card_id', $taskCardId)
            ->where('user_id',      $userId)
            ->where('task_column_id', $taskColumnId)
            ->update(['deleted_at' => Carbon::now()]);

        if ($rows === 0) {
            \Log::warning("Aucun responsable trouvé ou déjà supprimé", [
                'task_card_id' => $taskCardId,
                'user_id'      => $userId,
            ]);
            return false;
        }

        \Log::info("Responsable soft-deleted avec succès", ['rows' => $rows]);
        return true;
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
}