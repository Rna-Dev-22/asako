<?php

namespace App\Repositories;

use App\Models\ProjectUserRole;
use Carbon\Carbon;

class ProjectUserRoleRepository
{
    protected $model;

    public function __construct(ProjectUserRole $model)
    {
        $this->model = $model;
    }
    
    /**
     * updateProjectUserRoles Met à jour les rôles d'un membre
     *
     * @param  mixed $roles
     * @param  mixed $memberId
     * @param  mixed $projectId
     * @return void
     */
    public function updateProjectUserRoles(array $roles, int $memberId, int $projectId, $start_date = null) : void {
        $this->model->where(['user_id'=> $memberId, 'project_id' => $projectId])->update(['deleted_at' => Carbon::now()]);
        $start_date = $start_date ?? now();
        $newData = [];
        foreach ($roles as $role) {
            $newData[] = ['user_id' => $memberId, 'project_id' => $projectId, 'role_id' => $role, 'deleted_at' => null, 'start_date' => $start_date,];
        }
        $this->model->upsert(
        $newData,
        ['user_id', 'project_id', 'role_id'],
        ['deleted_at', 'start_date']
    );
    }
    

    /**
     * Ajoute un nouveau role aux membres
     * 
     * @param array.
     * @return ProjectUserRole
     */
    public function create(array $data) : ProjectUserRole {
        return $this->model->create($data);
    }

    public function deleteUserFromProject(int $userId, int $projectId) : void {
        $projectUserRoles = $this->model->where(['user_id' => $userId, 'project_id' => $projectId]);
        $projectUserRoles->update(['deleted_at' => Carbon::now()]);
    }

}
