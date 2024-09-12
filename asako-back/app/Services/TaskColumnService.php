<?php

namespace App\Services;

use App\Models\VTaskColumnsGlobalInfo;
use App\Models\VTaskColumnWithNbCard;
use App\Repositories\TaskColumnRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TaskColumnService {

    protected $modelRepository;

    public function __construct(TaskColumnRepository $modelRepository)
    {
        $this->modelRepository = $modelRepository;
    }

    public function remove(int $projectId, int $columnId) : void {
        $column = $this->modelRepository->findById($columnId);
        DB::transaction(function() use ($column, $columnId, $projectId) {
            $this->modelRepository->delete($columnId);
            $this->modelRepository->updateDownColumnPositionByPosition($column->position, $projectId);
        });
    }

    public function updateTitle(string $newTitle, int $columnId) : void {
        $data = [
            'title' => $newTitle
        ];
        $this->modelRepository->update($data, $columnId);
    }

    public function changeColumnPosition(int $columnId, int $projectId, int $position) : void {
        DB::transaction(function() use ($projectId, $columnId, $position) {
            $column = $this->modelRepository->findById($columnId);
            $this->modelRepository->updateUpColumnPositionByPosition($position, $projectId);
            $this->modelRepository->updatePosition($position, $columnId);
            $this->modelRepository->updateDownColumnPositionByPosition($column->position, $projectId);
        });
    }

    public function getColumnNumberInProject(int $projectId) : int {
        return $this->modelRepository->findInVNbTaskColumnInProjectByProjectId($projectId)->nb_column;
    }    
    
    public function getById(int $columnId) : VTaskColumnWithNbCard {
        return $this->modelRepository->findById($columnId);
    }

    
    public function getByProject(int $projectId) : Collection {
        return $this->modelRepository->findByProjectId($projectId);
    }

    /**
     * getTaskColumnGlobalInfoByProject Récupère toutes les informations globales des cartes dans chaque colonne du projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function getTaskColumnGlobalInfoByProject(int $projectId) : Collection {
        return $this->modelRepository->findGlobalInfoByProject($projectId);
    }
    
    /**
     * AddNewTaskColumn Ajoute une nouvelle colonne au tâche d'un projet
     *
     * @param  mixed $data
     * @return VTaskColumnsGlobalInfo
     */
    public function AddNewTaskColumn(array $data) : VTaskColumnsGlobalInfo {
        $nbColumns = $this->getColumnNumberInProject($data['project_id']);
        $data['position'] = $nbColumns + 1;
        return $this->modelRepository->create($data);
    }
}