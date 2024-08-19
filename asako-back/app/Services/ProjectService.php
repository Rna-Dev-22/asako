<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use App\Models\Role;
use App\Repositories\ProjectRepository;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ProjectService
{
    protected $projectRepository;
    protected $projectUserRoleService;
    protected $userService;
    public function __construct(ProjectRepository $projectRepository, ProjectUserRoleService $projectUserRoleService, UserService $userService)
    {
        $this->projectRepository = $projectRepository;
        $this->projectUserRoleService = $projectUserRoleService;
        $this->userService = $userService;
    }

    public function getMembers(int $projectId) : Collection {
        return $this->userService->getMembersByProject($projectId);
    }

    public function addMember(array $members, int $projectId) : void {
        DB::transaction(function() use ($members, $projectId) {
            $newMember = $this->userService->registerFromAddingMemberToProject($members);
            foreach ($members['roles'] as $role) {
                $projectUserRole = [
                    'user_id' => $newMember->id,
                    'role_id' => $role,
                    'project_id' => $projectId
                ];
                $this->projectUserRoleService->addProjectUserRole($projectUserRole);
            }
        });
    }

    public function removeMember(int $memberId, int $projectId) : void {
        $this->projectUserRoleService->removeMemberFromProject($memberId, $projectId);
    }

    /**
     * Crée un nouveau projet
     *
     * @param CreateProjectRequest $request la requête contenant les informations du projet
     * @return void
     */
    public function createProject(CreateProjectRequest $request) : Project {
        $data = $request->validated();
        return DB::transaction (function() use ($data) {
            $data['client_id'] = auth()->user()->id;
            $project = $this->projectRepository->create($data);
            $roles = [
                Role::PROJECT_ADMIN_ROLE
            ];
            $this->projectUserRoleService->updateProjectUserRoles($roles, $data['client_id'], $project->id);
            return $project;
        });
    }

    /**
     * Récupère tous les projets du client connecté
     *
     * @return Array les projets du client connecté et le nombre de projet
     */
    public function getClientConnectedProject() : Array {
        $projects = $this->projectRepository->findLabelledByClient(auth()->user()->id);
        return [
            'projects' => $projects,
            'nb_project' => count($projects)
        ];
    }

    /**
     * Met à jour le projet
     * 
     * @param UpdateProjectRequest $request la requête contenant les nouveaux informations du projet
     * @param $id l'identifiant du projet
     */
    public function updateProject(UpdateProjectRequest $request, $id) : void {
        $data = $request->validated();
        $this->projectRepository->update($data, $id);
    }


    /**
     * Supprime le projet
     * 
     * @param integer $id l'identifiant du projet à supprimer
     */
    public function deleteProject($id) : void {
        $this->projectRepository->delete($id);
    }

}
