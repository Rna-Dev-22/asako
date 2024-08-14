<?php

namespace App\Services;

use App\Models\MemberRole;
use App\Repositories\MemberRoleRepository;

class MemberRoleService
{
    protected $memberRoleRepository;
    public function __construct(MemberRoleRepository $memberRoleRepository)
    {
        $this->memberRoleRepository = $memberRoleRepository;
    }
    
    /**
     * updateMemberRole Met à jour les roles d'un membre
     *
     * @param  array $role
     * @param  int $memberId
     * @return void
     */
    public function updateMemberRole(array $roles, int $memberId) : void {
        $this->memberRoleRepository->updateMemberRoles($roles, $memberId);
    }
    
    /**
     * addMemberRole Ajoute un poste aux membres
     *
     * @param  array $data
     * @return MemberRole
     */
    public function addMemberRole(array $data) : MemberRole{
        return $this->memberRoleRepository->create($data);
    }

}
