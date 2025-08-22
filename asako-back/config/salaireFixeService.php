<?php

namespace App\Services;

use App\Models\Project;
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
        // ne permettre la MAJ que si projet en rémunération FIXE (=1)
        $project = $this->projectRepository->findProjectModelById($projectId);
        if ((int)$project->remuneration_type_id !== 1) {
            abort(422, 'Le projet n’est pas en rémunération FIXE.');
        }

        $this->salaireFixeRepository->upsert($projectId, $userId, $salaire);
    }
}
