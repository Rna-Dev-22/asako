<?php

namespace App\Services;

use App\Models\Member;
use App\Repositories\MemberRepository;
use App\Services\MemberRoleService;
use App\Services\UserService;
use App\Repositories\ProjectRepository;
use App\Services\PasswordResetService;
use App\Repositories\RoleRepository;
use App\Services\ProjectUserRoleService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator as PaginationLengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Models\Profil;
use App\Mail\MemberAddedMail;

class MemberService
{
    protected $memberRepository;
    protected $memberRoleService;
    protected $userService;
    protected $projectRepository;
    protected $passwordResetService;
    protected $roleRepository;
    protected $projectUserRoleService;
    protected $contactService;
    public function __construct(
        MemberRepository $memberRepository,
        MemberRoleService $memberRoleService,
        UserService $userService,
        ProjectRepository $projectRepository,
        PasswordResetService $passwordResetService,
        RoleRepository $roleRepository,
        ProjectUserRoleService $projectUserRoleService,
        ContactService $contactService
    ) {
        $this->memberRepository = $memberRepository;
        $this->memberRoleService = $memberRoleService;
        $this->userService = $userService;
        $this->projectRepository = $projectRepository;
        $this->passwordResetService = $passwordResetService;
        $this->roleRepository = $roleRepository;
        $this->projectUserRoleService = $projectUserRoleService;
        $this->contactService = $contactService;
    }
        
    /**
     * removeMember Enlève le membre du projet
     *
     * @param  mixed $memberId
     * @return void
     */
    public function removeMember(int $memberId) : void {
        $this->memberRepository->delete($memberId);
    }

    /**
     * updateMember Met à jour les informations du membre
     *
     * @param  mixed $data les nouveaux informations du membre
     * @param  mixed $memberId l'identifiant du membre
     */
    public function updateMember(array $data, int $memberId) : void {
        DB::transaction(function() use ($data, $memberId) {
            $this->memberRepository->update($data, $memberId);
            $this->memberRoleService->updateMemberRole($data['roles'], $memberId);    
        });
    }

    
    /**
     * getMemberByProject Récupère les membres dans le projets
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getMembersByProject(int $projectId) : Collection {
        return $this->memberRepository->findByProjectId($projectId);
    }    
       
   /**
    * getPaginatedMembersByProject Récupère les membres dans le projet avec une pagination
    *
    * @param  mixed $projectId
    * @param  mixed $perPage
    * @return PaginationLengthAwarePaginator
    */
   public function getPaginatedMembersByProject(int $projectId, int $perPage = Member::MEMBER_PAGINATION) : PaginationLengthAwarePaginator {
        return $this->memberRepository->findPaginatedByProjectId($projectId);
    }
        
    /**
     * getFilteredAndPaginatedMembersByProject Récupère les membres du projet avec un filtre et une pagination
     *
     * @param  mixed $projectId
     * @param  mixed $perPage
     * @return PaginationLengthAwarePaginator
     */
    public function getFilteredAndPaginatedMembersByProject(int $projectId, array $filters, int $perPage = Member::MEMBER_PAGINATION) : PaginationLengthAwarePaginator {
        return $this->memberRepository->findFilteredAndPaginatedByProjectId($projectId, $filters, $perPage);
    }

    /**
     * addMemberToProject Ajoute un nouveau membre dans le projet et défini ses rôles
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return Member
     */
    public function addMemberToProject(array $data, int $projectId) : Member {
        $data['project_id'] = $projectId;
        return DB::transaction(function() use ($data) {

            $roles = [];
            $member = $this->memberRepository->create($data);
            foreach ($data['roles'] as $roleIds) {
                $role['role_id'] = $roleIds;    
                $role['member_id'] = $member->id;
                $roles[] = $this->memberRoleService->addMemberRole($role);    
            }
            $member['roles'] = $roles;
            return $member;

        });
    }


}
