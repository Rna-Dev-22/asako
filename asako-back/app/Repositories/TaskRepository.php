<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

class TaskRepository
{
    // app/Repositories/TaskRepository.php
public function verifyCardInProject(int $cardId, int $projectId, int $columnId): bool
{
    return DB::table('task_cards')
        ->where('id', $cardId)
        ->where('task_column_id', $columnId)
        ->whereExists(function ($query) use ($projectId) {
            $query->select(DB::raw(1))
                  ->from('task_columns')
                  ->whereColumn('task_columns.id', 'task_cards.task_column_id')
                  ->where('task_columns.project_id', $projectId);
        })
        ->exists();
}
}