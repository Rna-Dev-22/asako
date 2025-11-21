<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use App\Http\Requests\MemberRequest;
use App\Exceptions\UserExistException;
use App\Http\Requests\FilterMemberRequest;
use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;

class ProjectController extends ConnectedController
{
    protected $projectService;

    /**
     * Crée une nouvelle instance de ProjectController.
     */
    public function __construct(ProjectService $projectService)
    {
        $this->projectService = $projectService;
    }

    public function getUserProfilInProject(int $projectId, int $userId): JsonResponse
    {
        try {
            $profil = $this->projectService->getUserProfilInProject($projectId, $userId);
            return response()->json($profil);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getProjectFlowById(int $projectId): JsonResponse
    {
        try {
            $flow = $this->projectService->getProjectFlowById($projectId);
            return response()->json($flow);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getMembers(int $projectId): JsonResponse
    {
        try {
            $members = $this->projectService->getMembers($projectId);
            return response()->json($members);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getMemberById(int $projectId, int $memberId): JsonResponse
    {
        try {
            $member = $this->projectService->getMemberById($projectId, $memberId);

            if (!$member) {
                return response()->json(['message' => 'Membre non trouvé dans le projet'], 404);
            }

            return response()->json($member, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }


    public function getFilteredAndPaginatedMembers(int $projectId, FilterMemberRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();
            $extras = $request->only([
                'search',
                'name',
                'profil',
                'profils',
                'role',
                'roles',
                'year',
                'month',
                'per_page'
            ]);

            $filters = array_merge($extras, $validated);

            $members = $this->projectService->getFilteredAndPaginatedMember($projectId, $filters);
            return response()->json($members);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function getCataloguebool($id)
    {
        $project = Project::findOrFail($id);

        return response()->json([
            'an_bolean_catalogue' =>$project->an_bolean_catalogue,
            'show_oos' =>$project->show_oos,
        ]);
    }

    public function updateShowOos(Request $request, $id)
    {
        $request->validate([
            'show_oos' => 'required|boolean',
        ]);

        $project = Project::findOrFail($id);
        $project->show_oos = $request->show_oos;
        $project->save();

        return response()->json([
            'message' => 'Affichage des produits hors stock mis à jour',
            'show_oos' => (bool) $project->show_oos,
        ]);
    }

    public function getNomCatalogue($id)
    {
        $project = Project::findOrFail($id);
        return response()->json(['catalogue_name' => $project->catalogue_name]);
    }

    public function updateCataloguebool(Request $request, $id)
    {
        $request->validate([
            'an_bolean_catalogue' => 'required|boolean',
        ]);

        $project = Project::findOrFail($id);
        $project->an_bolean_catalogue = $request->an_bolean_catalogue;
        $project->save();

        return response()->json(['message' => 'Catalogue mis à jour', 'project' => $project->an_bolean_catalogue]);
    }

    public function updateCataloguename(Request $request, $id)
    {

        $request->validate([
            'catalogue_name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('projects', 'catalogue_name')->ignore($id),
            ],
        ]);

        $project = Project::findOrFail($id);
        $project->catalogue_name = $request->catalogue_name;
        $project->save();

        return response()->json(['message' => 'Nom mis à jour', 'project' => $project]);
    }

    public function checkCatalogueName($name)
    {
        $project = Project::where('catalogue_name', $name)->first();

        if ($project) {
            return response()->json([
                'exists' => true,
                'project' => $project
            ], 200);
        }

        return response()->json([
            'exists' => false
        ], 200);
    }

    public function removeMember(int $projectId, int $memberId): JsonResponse
    {
        app(\App\Repositories\TrainingRepository::class)
            ->forceDetachAllTrainerTrainingsInProject($projectId, $memberId);
        try {
            $this->projectService->removeMember($memberId, $projectId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function addMember(MemberRequest $request, int $projectId): JsonResponse
    {
        try {
            $member = $request->validated();
            $sendEmail = $request->boolean('sendEmail');

            $this->projectService->addMember($member, $projectId, $sendEmail);

            return response()->json();
        } catch (UserExistException $e) {
            return response()->json([
                'errors' => [
                    'general' => $e->getMessage()
                ]
            ], 409);
        } catch (\Exception $e) {
            return response()->json([$e->getMessage()], 500);
        }
    }

    public function resendEmail(int $projectId, int $memberId): \Illuminate\Http\JsonResponse
    {
        try {
            $this->projectService->resendMemberEmail($memberId, $projectId);
            return response()->json(['message' => 'Email renvoyé avec succès']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function updateMember(MemberRequest $request, int $projectId, int $memberId): JsonResponse
    {
        request()->validate([
            'first_name' => 'sometimes|string',
            'last_name'  => 'sometimes|string',
            'mail'       => 'sometimes|nullable|email',
            'contact'    => 'sometimes|array',
            'contact.phone' => 'sometimes|nullable|string',
            'contact.facebook_username' => 'sometimes|nullable|string',
            'contact.facebook_link'     => 'sometimes|nullable|string',
            'roles'      => 'sometimes|array',
            'roles.*'    => 'integer|exists:roles,id',
            'profil_id'  => 'sometimes|nullable|integer|exists:profils,id',
            'status' => 'sometimes|in:0,1',
            'start_date' => 'sometimes|nullable|date_format:Y-m-d',
            'training_ids'   => 'sometimes|array',
            'training_ids.*' => 'integer|exists:training,id',
        ]);

        $data = request()->only([
            'first_name',
            'last_name',
            'mail',
            'contact',
            'roles',
            'profil_id',
            'status',
            'send_email',
            'start_date',
        ]);

        if (!empty($data['start_date'])) {
            $data['start_date'] = Carbon::parse($data['start_date'])->format('Y-m-d');
        } else {
            $data['start_date'] = null;
        }
        try {
            app(\App\Services\UserService::class)->updateMember($data, (int) $memberId, (int) $projectId);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'error' => 'Impossible de mettre à jour le membre.',
                'message' => $e->getMessage(),
            ], 500);
        }

        $trainingIds = request('training_ids', null);
        if (is_array($trainingIds)) {
            try {
                app(\App\Services\UserService::class)->softSyncTrainerTrainings(
                    (int) $projectId,
                    (int) $memberId,
                    array_map('intval', $trainingIds)
                );
            } catch (\Throwable $e) {
                return response()->json([
                    'ok' => true,
                    'warning' => 'Membre mis à jour, mais échec de la synchronisation des formations.',
                    'message' => $e->getMessage(),
                ], 200);
            }
        }

        return response()->json(['ok' => true]);
    }

    /**
     * API pour la création d'un projet
     */
    public function createProject(CreateProjectRequest $request): JsonResponse
    {
        try {
            $data = $this->projectService->createProject($request);
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour récupérer les projets du client connecté.
     */
    public function getClientConnectedProject(): JsonResponse
    {
        try {
            $projects = $this->projectService->getClientConnectedProject();
            return response()->json([$projects], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour mettre à jour un projet par son identifiant.
     */
    public function updateProject(UpdateProjectRequest $request, $id): JsonResponse
    {
        try {
            $project = $this->projectService->updateProject($request, $id);
            return response()->json($project, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour supprimer un projet par son identifiant.
     */
    public function deleteProject($id): JsonResponse
    {
        try {
            $this->projectService->deleteProject($id);
            return response()->json(['Projet supprimé'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * API pour récupérer un projet par son identifiant.
     */
    public function getProject($projectId): JsonResponse
    {
        $project = Project::find($projectId);
        if (!$project) {
            return response()->json([
                'message' => 'Projet non trouvé',
            ], 404);
        }

        return response()->json([
            'id' => $project->id,
            'name' => $project->name,
            'nif'=> $project->nif,
            'stat' => $project->stat,
            'rcs'=> $project->rcs,
            'adress' => $project->adress,
            'phone_number' => $project->phone_number,
            'email' => $project->email,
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
            $this->projectService->updateRemunerationType($projectId, (int)$type);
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

    public function getUserRolesInProject($projectId, $userId): JsonResponse
    {
        try {
            $projectId = (int) $projectId;
            $userId = (int) $userId;

            $roles = $this->projectService->getUserRolesInProject($projectId, $userId);

            return response()->json($roles);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
