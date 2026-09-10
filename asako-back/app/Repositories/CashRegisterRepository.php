<?php

namespace App\Repositories;

use App\Models\CashRegister;
use App\Models\VCashRegistersFlowLib;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CashRegisterRepository
{
    protected $model;
    protected $modelFlow;

    public function __construct(CashRegister $model, VCashRegistersFlowLib $modelFlow)
    {
        $this->model = $model;
        $this->modelFlow = $modelFlow;
    }

    public function findFlowByProject(int $projectId, array $filter, int $per_page) : LengthAwarePaginator {
        $name = strtoupper($filter['name'] ?? '');
        return $this->modelFlow
        ->where(['project_id' => $projectId])
        ->where(DB::raw('UPPER(name)'), 'like', "%" . $name . "%")
        ->orderBy($filter['orderBy'] ?? 'name', $filter['order'] ?? 'asc')
        ->paginate($per_page);
    }

    public function getProjectTotalFlowById(int $projectId) : ?VCashRegistersFlowLib {
        return $this->modelFlow
        ->selectRaw('project_id, SUM(total_inflow) as total_inflow, SUM(total_outflow) as total_outflow, SUM(total_profit) as total_profit')
        ->where(['project_id' => $projectId])
        ->first();
    }

    public function findByProject(int $projectId) : LengthAwarePaginator {
        return $this->model
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->paginate(6);
    }
    
    /**
     * findAllByProject Récupère toutes les caisses par projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findAllByProject($projectId) : Collection {
        return $this->model
            ->where(['project_id' => $projectId])
            ->whereNull('delete_at')
            ->orderBy('name', 'asc')
            ->get();
    }

    
    /**
     * create Enregistre une nouvelle caisse
     *
     * @param  mixed $data les informations de la caisse
     * @param  mixed $projectId l'ID du projet
     * @return CashRegister
     */
    public function create(array $data) : CashRegister {
        return $this->model->create($data);
    }

    
    /**
     * update Met à jour les informations d'une caisse
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function update(array $data, int $id) : void {
        $cashRegister = $this->model->findOrFail($id);
        $cashRegister->update($data);
    }

    public function softDelete(int $id) : void {
        $cashRegister = $this->model->findOrFail($id);
        $cashRegister->update(['delete_at' => now()]);
    }
        
}
