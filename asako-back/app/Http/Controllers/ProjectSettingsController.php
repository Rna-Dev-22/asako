<?php

namespace App\Http\Controllers;

use App\Services\ProjectSettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class ProjectSettingsController extends Controller
{
    protected $projectSettingsService;

    public function __construct(ProjectSettingsService $projectSettingsService)
    {
        $this->projectSettingsService = $projectSettingsService;
    }

    /**
     * @param int $projectId
     * @return JsonResponse
     */
    public function getCashMovementSettings(int $projectId): JsonResponse
    {
        try {
            $settings = $this->projectSettingsService->getCashMovementSettings($projectId);
            
            return response()->json([
                'success' => true,
                'data' => $settings
            ]);
        } catch (\Exception $e) {    
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des paramètres: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * @param Request $request
     * @param int $projectId
     * @return JsonResponse
     */
    public function updateAllowedProfiles(Request $request, int $projectId): JsonResponse
    {
        try {
            $request->validate([
                'profile_ids' => 'array',
                'profile_ids.*' => 'integer'
            ]);
            $profileIds = $request->input('profile_ids', []);
            
            $success = $this->projectSettingsService->updateAllowedProfiles($projectId, $profileIds);

            if ($success) {
                return response()->json([
                    'success' => true,
                    'message' => 'Profils autorisés mis à jour avec succès',
                    'data' => [
                        'profile_ids' => $profileIds
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour'
            ], 500);
            
        } catch (\Illuminate\Validation\ValidationException $e) {    
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }
}