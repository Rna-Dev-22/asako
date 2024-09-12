<?php

namespace App\Repositories;

use App\Models\TaskColumn;
use App\Models\VActiveTaskColumn;
use App\Models\VNbTaskColumnInProject;
use App\Models\VTaskColumnsGlobalInfo;
use App\Models\VTaskColumnWithNbCard;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TaskColumnRepository {

    protected $model;
    protected $taskColumnGlobalInfo;
    protected $vActiveTaskColumn;
    protected $vTaskColumnWithNbCard;
    protected $vNbTaskColumnInProject;
    
    public function __construct(
        TaskColumn $model, VTaskColumnsGlobalInfo $taskColumnGlobalInfo, VActiveTaskColumn $vActiveTaskColumn, VTaskColumnWithNbCard $vTaskColumnWithNbCard, VNbTaskColumnInProject $vNbTaskColumnInProject)
    {
        $this->model = $model;
        $this->taskColumnGlobalInfo = $taskColumnGlobalInfo;
        $this->vActiveTaskColumn = $vActiveTaskColumn;
        $this->vTaskColumnWithNbCard = $vTaskColumnWithNbCard;
        $this->vNbTaskColumnInProject = $vNbTaskColumnInProject;
    }

    public function delete(int $columnId) : void {
        $column = $this->model->find($columnId);
        $column->update(['deleted_at' => Carbon::now()]);
    }

    public function update(array $data, int $taskColumnId) : void {
        $column = $this->model->find($taskColumnId);
        $column->update($data);
    }

    public function updatePosition(int $position, int $taskColumnId) : void {
        DB::statement(
            'UPDATE task_columns SET position = ? WHERE id = ?',
            [$position, $taskColumnId]
        );
    }

    public function updateDownColumnPositionByPosition(int $position, int $projectId) : void {
        DB::statement(
            'UPDATE task_columns SET position = position - 1 WHERE position > ? AND project_id = ?',
            [$position, $projectId]
        );
    }
    
    public function updateUpColumnPositionByPosition(int $position, int $projectId) : void {
        DB::statement(
            'UPDATE task_columns SET position = position + 1 WHERE position >= ? AND project_id = ?',
            [$position, $projectId]
        );
    }

    public function findInVNbTaskColumnInProjectByProjectId(int $projectId) : VNbTaskColumnInProject {
        return $this->vNbTaskColumnInProject->where(['id' => $projectId])->first();
    }

    public function findById(int $columnId) : VTaskColumnWithNbCard {
        return $this->vTaskColumnWithNbCard->find($columnId);
    }
    
    /**
     * getByProject Recherche dans v_active_task_columns par rapport à l'id du projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findByProjectId(int $projectId) : Collection {
        return $this->vTaskColumnWithNbCard->where('project_id', $projectId)->get();
    }
    
    /**
     * findGlobalInfoByProject Recherche dans v_task_columns_global_info par rapport à l'id du projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findGlobalInfoByProject(int $projectId) : Collection {
        return $this->taskColumnGlobalInfo->where('project_id', $projectId)->get();
    }
    
    /**
     * create Enregistre une nouvelle colonne dans la base de donnée
     *
     * @param  mixed $data
     * @return VTaskColumnsGlobalInfo
     */
    public function create(array $data) : VTaskColumnsGlobalInfo {
        $created = $this->model->create($data);
        return $this->taskColumnGlobalInfo->find($created->id);
    }
}