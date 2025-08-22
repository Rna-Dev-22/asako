<?php

namespace App\Repositories;

use App\Models\SalaireFixe;

class SalaireFixeRepository
{
    public function findByProjectAndUser(int $projectId, int $userId): ?SalaireFixe
    {
        return SalaireFixe::where('project_id', $projectId)
            ->where('user_id', $userId)
            ->first();
    }

    public function upsert(int $projectId, int $userId, float $salaire): SalaireFixe
    {
        return SalaireFixe::updateOrCreate(
            ['project_id' => $projectId, 'user_id' => $userId],
            ['salaire' => $salaire]
        );
    }
}
