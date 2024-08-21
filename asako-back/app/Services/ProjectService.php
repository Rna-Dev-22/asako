<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Mail\MemberAddedMail;
use App\Models\Project;
use App\Models\Role;
use App\Models\VProjectsFlow;
use App\Repositories\ProjectRepository;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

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
    
    /**
     * getProjectFlowById Récupère le total d'entré, de sortie, de chiffre d'affaire brute dans un projet
     *
     * @param  mixed $projectId
     * @return VProjectsFlow
     */
    public function getProjectFlowById(int $projectId) : VProjectsFlow {
        return $this->projectRepository->findFlowById($projectId);
    }
    
    /**
     * getMembers Récupère tous les membres dans un projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getMembers(int $projectId) : Collection {
        return $this->userService->getMembersByProject($projectId);
    }

    /**
     * addMember Ajoute un membre au projet
     *
     * @param  mixed $member
     * @param  mixed $projectId
     * @return void
     */
    public function addMember(array $member, int $projectId) : void {
        DB::transaction(function() use ($member, $projectId) {
            $newMember = $this->userService->registerFromAddingMemberToProject($member);
            $this->projectUserRoleService->updateProjectUserRoles($member['roles'], $newMember->id, $projectId);
            $sender = auth()->user();
            $project = $this->projectRepository->findById($projectId);
            Mail::to($newMember->mail)->send(new MemberAddedMail($sender, $newMember, $project));
        });
    }
    
    /**
     * removeMember Enleve un membre du projet
     *
     * @param  mixed $memberId
     * @param  mixed $projectId
     * @return void
     */
    public function removeMember(int $memberId, int $projectId) : void {
        $this->projectUserRoleService->removeMemberFromProject($memberId, $projectId);
    }
    
    /**
     * updateMember Met à jour un membre du projet
     *
     * @param  mixed $member
     * @param  mixed $projectId
     * @param  mixed $memberId
     * @return void
     */
    public function updateMember(array $member, int $projectId, int $memberId) : void {
        DB::transaction(function() use ($member, $projectId, $memberId) {
            $this->userService->updateMember($member, $memberId);
            $this->projectUserRoleService->updateProjectUserRoles($member['roles'], $memberId, $projectId);
        });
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
