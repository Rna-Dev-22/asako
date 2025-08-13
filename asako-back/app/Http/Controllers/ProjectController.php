<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\FilterMemberRequest;
use App\Http\Requests\MemberRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use App\Models\Project;
use App\Models\RemunerationFixe;

class ProjectController extends ConnectedController
{

    protected $projectService;

    /**
     * Crée une nouvelle instance de ProjectController.
     *
     * @return void
     */
    public function __construct(ProjectService $projectService)
    {
        $this->projectService = $projectService;
    }

    public function getUserProfilInProject(int $projectId, int $userId) : JsonResponse {
        try {
            $profil = $this->projectService->getUserProfilInProject($projectId, $userId);
            return response()->json($profil);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getProjectFlowById(int $projectId) : JsonResponse {
        try {
            $flow = $this->projectService->getProjectFlowById($projectId);
            return response()->json($flow);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getMembers(int $projectId) : JsonResponse {
        try {
            $members = $this->projectService->getMembers($projectId);
            return response()->json($members);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getFilteredAndPaginatedMembers(int $projectId, FilterMemberRequest $request) : JsonResponse {
        try {
            $filters = $request->validated();
            $members = $this->projectService->getFilteredAndPaginatedMember($projectId, $filters);
            return response()->json($members);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function removeMember(int $projectId, int $memberId) : JsonResponse {
        try {
            $this->projectService->removeMember($memberId, $projectId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function addMember(MemberRequest $request, int $projectId) : JsonResponse {
        try {
            $member = $request->validated();
            $this->projectService->addMember($member, $projectId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    } 

    public function updateMember(MemberRequest $request, int $projectId, int $memberId) : JsonResponse {
        try {
            $member = $request->validated();
            $this->projectService->updateMember($member, $projectId, $memberId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }


    /**
     * API pour la création d'un projet
     *
     * @param CreateProjectRequest $request
     * @return JsonResponse
     */
    public function createProject(CreateProjectRequest $request) : JsonResponse {
        try {
            $data = $this->projectService->createProject($request);
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json(['error'=>$e->getMessage()], 500);
        }
    }

    /**
     * API pour récupérer les projets du client connecté.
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

    /**
     * API pour mettre à jour un projet par son identifiant.
     * 
     * @param UpdateProjectRequest $request
     * @param integer $id l'identifiant du projet à mettre à jour.
     * @return JsonResponse
     */
    public function updateProject(UpdateProjectRequest $request, $id) : JsonResponse {
        try {
            $this->projectService->updateProject($request, $id);
            return response()->json(['Projet met à jour'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour supprimer un projet par son identifiant.
     * 
     * @param integer $id l'identifiant du projet à supprimer
     * @return JsonResponse
     */
    public function deleteProject($id) : JsonResponse {
        try {
            $this->projectService->deleteProject($id);
            return response()->json(['Projet supprimé'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour récupérer un projet par son identifiant.
     * 
     * @param integer $projectId l'identifiant du projet à récupérer
     * @return JsonResponse
     */
    public function getProject($projectId): JsonResponse{
        $project = Project::find($projectId);
        if (!$project) {
            return response()->json([
                'message' => 'Projet non trouvé',
            ], 404);
        }
        return response()->json([
            'id' => $project->id,
            'project_type_id' => (int) $project->project_type_id,
            'name' => $project->name,
            'project_type_id' => $project->project_type_id,
            'remuneration_type_id' => $project->remuneration_type_id, 
        ]);
    }
    

    public function getRemunerationType($projectId): JsonResponse
    {
        try {
            $type = $this->projectService->getRemunerationType($projectId);
            return response()->json(['remuneration_type_id' => $type]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function updateRemunerationType($projectId): JsonResponse
    {
        try {
            $type = request()->input('remuneration_type_id');
            if (!$type) {
                return response()->json(['error' => 'Type de rémunération requis'], 400);
            }
            $this->projectService->updateRemunerationType($projectId, $type);
            return response()->json(['message' => 'Type de rémunération mis à jour']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function getRemunerationFixe($projectId, $userId)
    {
        $salaire = $this->projectService->getRemunerationFixe($projectId, $userId);

        if ($salaire === null) {            
            return response()->json(['salaire' => null]);
        }

        return response()->json(['salaire' => $salaire]);
    }

    public function getUserRolesInProject(int $projectId, int $userId): JsonResponse {
    try {
        $roles = $this->projectService->getUserRolesInProject($projectId, $userId);
        return response()->json($roles);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
}




    

}
