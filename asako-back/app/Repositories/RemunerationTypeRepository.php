<?php

namespace App\Repositories;

use App\Models\RemunerationType;
use Illuminate\Support\Collection;

class RemunerationTypeRepository
{
    public function all(): Collection
    {        
        return RemunerationType::query()
            ->select('id', 'name')
            ->orderBy('name')
            ->get();
    }
}
