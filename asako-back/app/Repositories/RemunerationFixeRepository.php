<?php

namespace App\Repositories;

use App\Models\RemunerationFixe;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class RemunerationFixeRepository
{
    protected RemunerationFixe $model;

    public function __construct(RemunerationFixe $model)
    {
        $this->model = $model;
    }
    
    protected function baseQuery(int $projectId): Builder
    {
        return $this->model
            ->with([            
                'user.profil' => function ($q) use ($projectId) {
                    $q->where('project_user_profils.project_id', $projectId);                    
                },
    
                'user.roles' => function ($q) use ($projectId) {
                    $q->where('project_user_roles.project_id', $projectId)
                      ->whereNull('project_user_roles.deleted_at'); 
                },
            ])
            ->where('project_id', $projectId);
    }

    protected function selectColumns(): array
    {
        return [
            'id','user_id','project_id','salaire','prime','penalite',
            'salaire_total','status','cash_movement_id','year','month',
        ];
    }

    protected function squashProfil($row): void
    {
        if ($row && $row->relationLoaded('user') && $row->user && $row->user->relationLoaded('profil')) {
            $first = $row->user->profil->first();
            $row->user->setRelation('profil', $first);
        }
    }

    protected function squashOnCollection(Collection $items): Collection
    {
        return $items->transform(function ($it) { $this->squashProfil($it); return $it; });
    }

    protected function squashOnPaginator(LengthAwarePaginator $p): LengthAwarePaginator
    {
        if (method_exists($p, 'through')) {
            return $p->through(function ($it) { $this->squashProfil($it); return $it; });
        }
        $p->getCollection()->transform(function ($it) { $this->squashProfil($it); return $it; });
        return $p;
    }


    public function getAllByProject(int $projectId): Collection
    {
        $rows = $this->baseQuery($projectId)
            ->select($this->selectColumns())
            ->get();

        return $this->squashOnCollection($rows);
    }

    public function getAllByProjectPaginated(int $projectId, int $perPage = 10, array $filters = []): LengthAwarePaginator
    {
        $q = $this->baseQuery($projectId);

        if (!empty($filters['year']))  $q->where('year',  (int)$filters['year']);
        if (!empty($filters['month'])) $q->where('month', (int)$filters['month']);

        $page = $q->select($this->selectColumns())->paginate($perPage);
        return $this->squashOnPaginator($page);
    }

    public function getFilteredByProjectPaginated(int $projectId, array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $q = $this->baseQuery($projectId);

        
        if (!empty($filters['search'])) {
            $s = $filters['search'];
            $q->whereHas('user', fn($qq) =>
                $qq->where('first_name','LIKE',"%{$s}%")
                   ->orWhere('last_name','LIKE',"%{$s}%"));
        }

        
        if (!empty($filters['profil'])) {
            $p = $filters['profil'];
            $q->whereHas('user.profil', function ($qq) use ($p, $projectId) {
                $qq->where('project_user_profils.project_id', $projectId)
                   ->where(function ($qqq) use ($p) {
                       if (is_numeric($p)) {
                           $qqq->where('profils.id', (int)$p);
                       } else {
                           $qqq->where('profils.name', $p);
                       }
                   });                
            });
        }

        
        if (!empty($filters['role'])) {
            $r = $filters['role'];
            $q->whereHas('user.roles', function ($qq) use ($r, $projectId) {
                $qq->where('project_user_roles.project_id', $projectId)
                   ->whereNull('project_user_roles.deleted_at')
                   ->where(function ($qqq) use ($r) {
                       if (is_numeric($r)) {
                           $qqq->where('roles.id', (int)$r);
                       } else {
                           $qqq->where('roles.name', $r);
                       }
                   });
            });
        }

        $year  = isset($filters['year'])  && $filters['year']  !== '' ? (int) $filters['year']  : (int) date('Y');
        $month = isset($filters['month']) && $filters['month'] !== '' ? (int) $filters['month'] : (int) date('n');
        $q->where('year', $year)->where('month', $month);

        $page = $q->select($this->selectColumns())->paginate($perPage);
        return $this->squashOnPaginator($page);
    }

    public function updateStatus(int $id, string $newStatus): RemunerationFixe
    {
        $rem = $this->model->findOrFail($id);
        $rem->status = $newStatus;
        $rem->save();
        return $rem;
    }

    public function updateAmounts(int $id, array $data): RemunerationFixe
    {
        $rem = $this->model->findOrFail($id);

        $rem->prime    = (float)($data['prime']    ?? 0);
        $rem->penalite = (float)($data['penalite'] ?? 0);
        $rem->salaire_total = (float)$rem->salaire + $rem->prime - $rem->penalite;

        $rem->save();
        return $rem;
    }

    public function updateCashMovementLink(int $id, ?int $cashMovementId = null): RemunerationFixe
    {
        $rem = $this->model->findOrFail($id);
        $rem->cash_movement_id = $cashMovementId;
        $rem->save();
        return $rem;
    }
}
