<?php

namespace App\Repositories;

use App\Models\Member;
use App\Models\VMemberWithRoles;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class MemberRepository
{
    protected $model;
    protected $vMemberWithRole;

    public function __construct(Member $model, VMemberWithRoles $vMemberWithRole)
    {
        $this->model = $model;
        $this->vMemberWithRole = $vMemberWithRole;
    }
        
    /**
     * delete Supprime le membre du projet
     *
     * @param  mixed $memberId
     * @return void
     */
    public function delete(int $memberId) : void {
        $member = $this->model->findOrFail($memberId);
        $member->update(['deleted_at' => Carbon::now()]);
    }

    /**
     * update Met à jour les informations d'un membre
     *
     * @param  mixed $data les nouveaux informations
     * @param  mixed $memberId l'identifiant du membre
     */
    public function update(array $data, int $memberId) : void {
        $member = $this->model->findOrFail($memberId);
        $member = $member->update($data);
    }
    
    /**
     * findByProjectId Recherche les membres du projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findByProjectId(int $projectId) : Collection {
        return $this->vMemberWithRole->where(['project_id' => $projectId])->get();
    }


    /**
     * Enregistre un nouveau member dans le projet.
     * 
     * @param array les informations du nouveau member.
     * @return Member le nouveau membre.
     */
    public function create(array $data) : Member {
        return $this->model->create($data);
    }

}
