<?php

namespace App\Services;

use App\Models\MemberRole;
use App\Models\ProjectUserRole;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Repositories\ProjectUserRoleRepository;

class ProjectUserRoleService
{
    protected $projectUserRoleRepository;
    public function __construct(ProjectUserRoleRepository $projectUserRoleRepository)
    {
        $this->projectUserRoleRepository = $projectUserRoleRepository;
    }
    
    /**
     * updateMemberRole Met à jour les roles d'un membre
     *
     * @param  array $role
     * @param  int $memberId
     * @return void
     */
   public function updateProjectUserRoles(array $roles, int $memberId, int $projectId): void
{
    try {
        $this->projectUserRoleRepository->updateProjectUserRoles($roles, $memberId, $projectId);
        Log::info("Rôles mis à jour pour le membre $memberId du projet $projectId.", [
            'roles' => $roles
        ]);
    } catch (\Exception $e) {
        Log::error("Erreur lors de la mise à jour des rôles du membre $memberId du projet $projectId.", [
            'exception' => $e,
            'roles' => $roles
        ]);
        throw $e;
    }
}
    
    /**
     * addMemberRole Ajoute un poste aux membres
     *
     * @param  array $data
     * @return MemberRole
     */
    public function addProjectUserRole(array $data) : ProjectUserRole {
        return $this->projectUserRoleRepository->create($data);
    }

    public function removeMemberFromProject(int $memberId, int $projectId) : void {
        $this->projectUserRoleRepository->deleteUserFromProject($memberId, $projectId);
    }

        /**
     * Récupère tous les roles d'un membre dans un projet
     *
     * @param int $memberId
     * @param int $projectId
     * @return array<int>
     */
    public function getProjectUserRoles(int $memberId, int $projectId): array
    {
        return DB::table('project_user_roles')
            ->where('user_id', $memberId)
            ->where('project_id', $projectId)
            ->pluck('role_id')
            ->map(fn ($id) => (int) $id)
            ->toArray();
    }
    public function updateStatus(int $userId, int $projectId, int $status): void
    {
    ProjectUserRole::forUserProject($userId, $projectId)
            ->update(['status' => $status]);
    }
}
