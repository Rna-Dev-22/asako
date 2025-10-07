<?php

namespace App\Services;

use App\Repositories\RemunerationTypeRepository;
use Illuminate\Support\Collection;

class RemunerationTypeService
{
    public function __construct(
        private RemunerationTypeRepository $repository
    ) {}

    public function getAll(): Collection
    {
        return $this->repository->all();
    }
}
