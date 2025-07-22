<?php

namespace App\Repositories;

use App\Models\Remuneration;

class RemunerationRepository
{
    public function isPaidForCurrentMonth($userId)
    {
        return Remuneration::where('user_id', $userId)
            ->whereMonth('created_at', date('m'))
            ->whereYear('created_at', date('Y'))
            ->exists();
    }

    public function pay($userId)
    {
        return Remuneration::create(['user_id' => $userId]);
    }

    public function unpay($userId)
    {
        return Remuneration::where('user_id', $userId)
            ->whereMonth('created_at', date('m'))
            ->whereYear('created_at', date('Y'))
            ->delete();
    }

    public function getAllForCurrentMonth()
    {
        return Remuneration::whereMonth('created_at', date('m'))
            ->whereYear('created_at', date('Y'))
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


}
