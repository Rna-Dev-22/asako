<?php

namespace App\Repositories;

use App\Models\SalaireFixe;
use Carbon\Carbon;

class SalaireFixeRepository
{
    public function findByProjectAndUser(int $projectId, int $userId): ?SalaireFixe
    {
        return SalaireFixe::where('project_id', $projectId)
            ->where('user_id', $userId)
            ->latest('created_at')
            ->first();
    }

    public function findByProjectUserAndPeriod(int $projectId, int $userId, int $year, int $month): ?SalaireFixe
    {
        return SalaireFixe::where('project_id', $projectId)
            ->where('user_id', $userId)
            ->whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->first();
    }

    public function upsertForCurrentMonth(int $projectId, int $userId, float $salaire): SalaireFixe
    {
        $now = Carbon::now();
        $year = $now->year;
        $month = $now->month;

        $record = $this->findByProjectUserAndPeriod($projectId, $userId, $year, $month);

        if ($record) {

            $record->update([
                'salaire' => $salaire,
            ]);
            return $record;
        }
        return SalaireFixe::create([
            'project_id' => $projectId,
            'user_id'    => $userId,
            'salaire'    => $salaire,
            'created_at' => $now,
        ]);
    }
}
