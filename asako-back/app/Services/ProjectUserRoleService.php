<?php

namespace App\Services;

use App\Models\MemberRole;
use App\Models\ProjectUserRole;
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
    public function updateProjectUserRoles(array $roles, int $memberId, int $projectId) : void{
        try {
            $this->projectUserRoleRepository->updateProjectUserRoles($roles, $memberId, $projectId);
        } catch (\Exception $e) {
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

    
}
