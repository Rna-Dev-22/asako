<?php

namespace App\Repositories;

use App\Models\MemberRole;
use Carbon\Carbon;

class MemberRoleRepository
{
    protected $model;

    public function __construct(MemberRole $model)
    {
        $this->model = $model;
    }
    
    /**
     * updateMemberRoles Met à jour les rôles d'un membre
     *
     * @param  mixed $data
     * @param  mixed $memberId
     * @return void
     */
    public function updateMemberRoles(array $roles, int $memberId) : void {
        $this->model->where('member_id', $memberId)->update(['deleted_at' => Carbon::now()]);
        $newData = [];
        foreach ($roles as $role) {
            $newData[] = ['member_id' => $memberId, 'role_id' => $role, 'deleted_at' => null];
        }
        $this->model->upsert($newData, ['member_id', 'role_id'], ['deleted_at']);
    }


    /**
     * Ajoute un nouveau role aux membres
     * 
     * @param array.
     * @return MemberRole
     */
    public function create(array $data) : MemberRole {
        return $this->model->create($data);
    }

}
