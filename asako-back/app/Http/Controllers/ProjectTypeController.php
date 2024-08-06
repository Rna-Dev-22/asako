<?php

namespace App\Http\Controllers;

use App\Services\ProjectTypeService;
use Illuminate\Http\JsonResponse;

class ProjectTypeController extends Controller
{
    protected $projectTypeService;

    
    /**
     * Crée une nouvelle instance de ProjectController.
     *
     * @return void
     */
    public function __construct(ProjectTypeService $projectTypeService)
    {
        $this->middleware('auth:api', []);
        $this->projectTypeService = $projectTypeService;
    }

    /**
     * API pour récupérer tous les types de projets
     *
     * @return JsonResponse
     */
    public function getAllProjectType() : JsonResponse {
        try {
            $projectTypes = $this->projectTypeService->getAllProjectType();
            return response()->json($projectTypes, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
