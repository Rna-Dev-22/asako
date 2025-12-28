<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Profil;

class ProjectSettingsService
{
    /**
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getAllProfiles()
    {
        return Profil::orderBy('name')->get();
    }

    /**
     * Récupère les IDs des profils actuellement autorisés pour un projet.
     * 
     * @param int $projectId
     * @return array Tableau d'IDs de profils 
     */
    public function getAllowedProfilesForProject(int $projectId): array
    {
        $project = Project::find($projectId);
        
        if (!$project || !$project->allowed_cash_movement_profiles) {
            return [];
        }
        
        return $project->allowed_cash_movement_profiles;
    }

    /**
     * Met à jour les profils autorisés à être responsables de mouvements de caisse.
     * 
     * @param int $projectId
     * @param array|null $profileIds Tableau d'IDs de profils
     * @return bool
     */
    public function updateAllowedProfiles(int $projectId, ?array $profileIds): bool
    {
        $project = Project::findOrFail($projectId);
        $project->allowed_cash_movement_profiles = empty($profileIds) ? null : $profileIds;
        
        return $project->save();
    }

    /**
     * Récupère toutes les données nécessaires pour l'interface de paramétrage.
     * 
     * @param int $projectId
     * @return array
     */
    public function getCashMovementSettings(int $projectId): array
    {
        return [
            'all_profiles' => $this->getAllProfiles(),
            'allowed_profiles' => $this->getAllowedProfilesForProject($projectId)
        ];
    }
}