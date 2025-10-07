<?php

namespace App\Services;

use App\Repositories\ProjectRepository;
use App\Repositories\SalaireFixeRepository;

class SalaireFixeService
{
    public function __construct(
        private ProjectRepository $projectRepository,
        private SalaireFixeRepository $salaireFixeRepository,
    ) {}

    public function getForUser(int $projectId, int $userId): ?float
    {
        $row = $this->salaireFixeRepository->findByProjectAndUser($projectId, $userId);
        return $row?->salaire;
    }

    public function updateForUser(int $projectId, int $userId, float $salaire): void
    {        
        $project = $this->projectRepository->findProjectModelById($projectId);
        if ((int)$project->remuneration_type_id !== 1) {
            abort(422, 'Le projet n’est pas en rémunération FIXE.');
        }

        $this->salaireFixeRepository->upsertForCurrentMonth($projectId, $userId, $salaire);
    }

    public function getHistoryForUser(int $projectId, int $userId, int $year): array
    {
        $rows = $this->salaireFixeRepository->findByProjectUserAndYear($projectId, $userId, $year);
        
        return $rows->map(function ($r) {
            return [
                'month' => (int) $r->created_at->format('n'),
                'salaire' => (float) preg_replace('/[^\d.-]/', '', (string) $r->salaire),
            ];
        })->toArray();
    }


}
