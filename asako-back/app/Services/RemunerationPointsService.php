<?php

namespace App\Services;

use App\Repositories\RemunerationPointsRepository;

class RemunerationPointsService
{
    protected RemunerationPointsRepository $repo;

    public function __construct(RemunerationPointsRepository $repo)
    {
        $this->repo = $repo;
    }

    public function getHistory(int $projectId, int $userId, int $year): array
    {
        $monthly = $this->repo->getUserMonthlyPoints($projectId, $userId, $year);
        $total   = collect($monthly)->sum('points');

        // normalisation sur 12 mois
        $byMonth = collect($monthly)->keyBy('month');
        $normalized = [];
        for ($m = 1; $m <= 12; $m++) {
            $normalized[] = [
                'month'  => $m,
                'points' => (int)($byMonth[$m]['points'] ?? 0),
            ];
        }

        return [
            'monthly'      => $normalized,
            'total_points' => (int)$total,
        ];
    }

    public function getMonthlyDetails(int $projectId, int $userId, int $year, int $month): array
    {
        return $this->repo->getUserMonthlyPointDetails($projectId, $userId, $year, $month);
    }
}
