<?php

namespace App\Repositories;

use Illuminate\Support\Facades\DB;

class RemunerationPointsRepository
{
    public function getUserMonthlyPoints(int $projectId, int $userId, int $year): array
    {
        return DB::table('task_card_responsible_members as p')
            ->join('task_cards as c', 'c.id', '=', 'p.task_card_id')
            ->join('task_columns as col', 'col.id', '=', 'p.task_column_id')
            ->where('col.project_id', $projectId)
            ->where('p.user_id', $userId)
            ->whereYear('p.created_at', $year)
            ->selectRaw('MONTH(p.created_at) as month, COALESCE(SUM(p.point), 0) as points')
            ->groupBy(DB::raw('MONTH(p.created_at)'))
            ->orderBy(DB::raw('MONTH(p.created_at)'))
            ->get()
            ->map(fn($r) => [
                'month'  => (int) $r->month,
                'points' => (int) $r->points
            ])
            ->all();
    }

    public function getUserMonthlyPointDetails(int $projectId, int $userId, int $year, int $month): array
    {
        $rows = DB::table('task_card_responsible_members as p')
            ->join('task_cards as c', 'c.id', '=', 'p.task_card_id')
            ->join('task_columns as col', 'col.id', '=', 'p.task_column_id')
            ->where('col.project_id', $projectId)
            ->where('p.user_id', $userId)
            ->whereYear('p.created_at', $year)
            ->whereMonth('p.created_at', $month)
            ->select([
                'p.id as id',
                DB::raw('c.name as task_name'),
                'p.created_at as date',
                'p.point as points',
                'c.done as status',
            ])
            ->orderBy('p.created_at', 'desc')
            ->get();

        $tasks = $rows->map(fn($r) => [
            'id'        => (int) $r->id,
            'task_name' => $r->task_name ?? '(Tâche)',
            'date'      => $r->date,
            'points'    => (int) ($r->points ?? 0),
            'status'    => $r->status ? 'Terminé' : 'En cours',
        ])->all();

        return [
            'total_points' => array_sum(array_column($tasks, 'points')),
            'tasks'        => $tasks,
        ];
    }
}
