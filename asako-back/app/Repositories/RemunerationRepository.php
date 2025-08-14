<?php

namespace App\Repositories;

use App\Models\Remuneration;
use App\Models\RemunerationFixe;
use Carbon\Carbon;

class RemunerationRepository
{
     public function isPaidForPeriod($userId, $year, $month)
    {
        return Remuneration::where('user_id', $userId)
            ->whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->exists();
    }


    public function pay($userId, $year, $month)
    {
        $createdAt = \Carbon\Carbon::createFromDate($year, $month, 1)->startOfDay();

        // On vérifie s’il existe déjà une rémunération pour cet utilisateur et cette période
        $existing = Remuneration::where('user_id', $userId)
            ->whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->first();

        if ($existing) {
            return $existing;
        }

        // Sinon, on crée une nouvelle rémunération en fixant created_at
        $remuneration = new Remuneration();
        $remuneration->user_id = $userId;
        $remuneration->created_at = $createdAt;
        $remuneration->updated_at = $createdAt;

        $remuneration->save();

        return $remuneration;
    }


    public function unpay($userId, $year, $month)
    {
        return Remuneration::where('user_id', $userId)
            ->whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->delete();
    }

    public function getAllForPeriod($year, $month)
    {
        return Remuneration::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->get();
    }
    public function getRemunerationsPaginatedByProject($projectId, $perPage = 5, $page = 1)
    {
        return Remuneration::with('user')
            ->whereHas('user.projects', function ($q) use ($projectId) {
                $q->where('projects.id', $projectId);
            })
            ->paginate($perPage, ['*'], 'page', $page);
    }
    /**
     * Supprimer les rémunérations des membres sans points ce mois-ci
     */
    public function cleanZeroPointRemunerations()
    {
        $currentMonth = date('m');
        $currentYear = date('Y');

        return Remuneration::whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->whereDoesntHave('user.taskCardResponsibleMembers', function ($query) use ($currentMonth, $currentYear) {
                $query->whereMonth('created_at', $currentMonth)
                    ->whereYear('created_at', $currentYear)
                    ->where('point', '>', 0);
            })
            ->delete();
    }
    public function updateOrCreateFixe(int $projectId, int $userId, float $montant): void
        {
            $now = Carbon::now();
            $month = $now->month;
            $year = $now->year;

            $remuneration = RemunerationFixe::firstOrNew([
                'project_id' => $projectId,
                'user_id' => $userId,
                'month' => $month,
                'year' => $year
            ]);

            $remuneration->salaire = $montant;
            $remuneration->prime = $remuneration->prime ?? 0;
            $remuneration->penalite = $remuneration->penalite ?? 0;
            $remuneration->salaire_total = $montant;
            $remuneration->status = $remuneration->status ?? 0;

            $remuneration->save();
        }



}
