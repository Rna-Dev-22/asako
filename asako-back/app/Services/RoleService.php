<?php

namespace App\Services;

use App\Repositories\RoleRepository;
use Illuminate\Database\Eloquent\Collection;

class RoleService
{
    protected $roleRepository;
    public function __construct(RoleRepository $roleRepository)
    {
        $this->roleRepository = $roleRepository;
    }
    
    /**
     * getAllRole Récupère tous les postes
     *
     * @return Collection
     */
    public function getAllRole() : Collection {
        return $this->roleRepository->findAll();
    }

    public function getRoleName(int $id): ?string
    {
        return $this->roleRepository->getRoleNameById($id);
    }
}
