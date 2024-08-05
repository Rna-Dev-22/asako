<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateProjectRequest;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;

class ProjectController extends Controller
{

    protected $projectService;
    /**
     * Crée une nouvelle instance de ProjectController.
     *
     * @return void
     */
    public function __construct(ProjectService $projectService)
    {
        $this->middleware('auth:api', []);
        $this->projectService = $projectService;
    }


    /**
     * API pour la création d'un projet
     *
     * @params CreateProjectRequest $request
     * @return JsonResponse
     */
    public function createProject(CreateProjectRequest $request) : JsonResponse {
        try {
            $this->projectService->createProject($request);
            return response()->json(['Projet créé'], 200);
        } catch (\Exception $e) {
            return response()->json(['error'=>$e->getMessage()], 500);
        }
    }

    /**
     * API pour récupérer les projets du client connecté
     *
     * @return JsonResponse
     */
    public function getClientConnectedProject() : JsonResponse {
        try {
            $projects = $this->projectService->getClientConnectedProject();
            return response()->json([$projects], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }


}
