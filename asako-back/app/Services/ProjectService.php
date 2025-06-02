<?php

namespace App\Services;

use App\Http\Requests\CreateProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Mail\MemberAddedMail;
use App\Models\Profil;
use App\Models\Project;
use App\Models\ProjectUserProfil;
use App\Models\Role;
use App\Models\User;
use App\Models\VProjectsFlow;
use App\Models\VProjectsWithUserProfil;
use App\Models\ViewActiveProjectsWithUser;
use App\Repositories\ProjectRepository;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Repositories\RoleRepository;
use App\Http\Controllers\ContactController;

class ProjectService
{
    protected $projectRepository;
    protected $projectUserRoleService;
    protected $userService;
    protected $projectUserProfilService;
    protected $passwordResetService;
    protected $roleRepository;
    protected $contactService;

    public function __construct(
        ProjectRepository $projectRepository, ProjectUserRoleService $projectUserRoleService, UserService $userService, ProjectUserProfilService $projectUserProfilService, PasswordResetService $passwordResetService, RoleRepository $roleRepository, ContactService $contactService)
    {
        $this->projectRepository = $projectRepository;
        $this->projectUserRoleService = $projectUserRoleService;
        $this->userService = $userService;
        $this->projectUserProfilService = $projectUserProfilService;
        $this->passwordResetService = $passwordResetService;
        $this->roleRepository = $roleRepository;
        $this->contactService = $contactService;
    }

    public function getUserProfilInProject(int $project, int $userId) : ?VProjectsWithUserProfil {
        return $this->projectRepository->findUserProfilInProject($project, $userId);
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

    public function getFilteredAndPaginatedMember(int $projectId, array $filters, int $perPage = User::USER_PAGINATION) : LengthAwarePaginator {
        return $this->userService->getFilteredAndPaginatedMembersByProject($projectId, $filters, $perPage);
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
            $this->projectUserProfilService->attributeProfil($newMember->id, $projectId, $member['profil_id']);
            $this->projectUserRoleService->updateProjectUserRoles($member['roles'], $newMember->id, $projectId);
            $sender = auth()->user();
            $project = $this->projectRepository->findById($projectId);
            $token = $this->passwordResetService->createPasswordResetToken($newMember->id);
            $roles = $this->roleRepository->getRoleNameById($member['roles']);
            $contact = $this->contactService->getContact($member['contact']);
            $profilName = Profil::find($member['profil_id'])?->name ?? 'Poste inconnu';
            Mail::to($newMember->mail)->send(new MemberAddedMail($sender, $newMember, $project, $token, $roles, $contact, $profilName));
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
        DB::transaction(function() use ($memberId, $projectId) {
            $this->projectUserProfilService->removeProfil($memberId, $projectId); 
            $this->projectUserRoleService->removeMemberFromProject($memberId, $projectId);
        });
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
            $this->projectUserProfilService->changeProfil($memberId, $projectId, $member['profil_id']);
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
            $userId = auth()->user()->id;
            $data['client_id'] = $userId;
            $project = $this->projectRepository->create($data);
            $this->projectUserProfilService->attributeProfil($userId, $project->id, Profil::PROFIL_ADMIN_ID);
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
    public function getClientConnectedProject(): array {
    $projects = $this->projectRepository->findLabelledByClient(auth()->user()->id);

    $formatted = $projects->map(function ($project) {
        return [
            'id' => $project->id,
            'name' => $project->project_name,
            'project_type' => $project->name, 
            'description' => $project->description,
            'profil_id' => $project->profil_id,
            'profil' => $project->profil,
            'user_id' => $project->user_id,
        ];
    });

    return [
        'projects' => $formatted,
        'nb_project' => count($formatted)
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
