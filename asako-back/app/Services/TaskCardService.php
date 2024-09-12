<?php

namespace App\Services;

use App\Models\TaskCard;
use App\Models\VTaskCardFullInfo;
use App\Models\VTaskCardsLib;
use App\Repositories\TaskCardRepository;
use Illuminate\Support\Facades\DB;

class TaskCardService {

    protected $modelRepository;

    public function __construct(TaskCardRepository $modelRepository)
    {
        $this->modelRepository = $modelRepository;
    }

    public function remove(int $cardId, int $columnId) : void {
        DB::transaction(function() use ($cardId, $columnId) {
            $card = $this->modelRepository->findById($cardId);
            $this->modelRepository->delete($cardId);
            $this->modelRepository->updateDownByOnePosition($columnId, $card->position);
        });
    }

    public function check(int $cardId) : void {
        $data['done'] = true;
        $this->modelRepository->update($data, $cardId);
    }

    public function uncheck(int $cardId) : void {
        $data['done'] = false;
        $this->modelRepository->update($data, $cardId);
    }

    public function updateCardName(string $name, int $cardId) : void {
        $data['name'] = $name;
        $this->modelRepository->update($data, $cardId);
    }

    public function moveCard(int $cardId, int $columnId, int $position) : void {
        DB::transaction(function() use ($cardId, $columnId, $position) {
            $card = $this->modelRepository->findById($cardId);
            if ($columnId === $card->task_column_id) {
                $oldPosition = $card->position;
                $dataToUpdate = [
                    'task_column_id' => $columnId,
                    'position' => 0
                ];
                $card->update($dataToUpdate);
                $increment = 0;
                $min = 0;
                $max = 0;
                if ($oldPosition < $position) {
                    $increment  = -1;   
                    $min = $oldPosition;
                    $max = $position;
                } else {
                    $increment = 1;
                    $min = $position;
                    $max = $oldPosition;
                }
                $this->modelRepository->updatePositionBetweenTwoPosition($columnId, $min, $max, $increment);
                $dataToUpdate['position'] = $position;
                $card->update($dataToUpdate);
            } else {
                $this->modelRepository->updateUpByOnePosition($columnId, $position);
                $dataToUpdate = [
                    'task_column_id' => $columnId,
                    'position' => $position
                ];
                $this->modelRepository->updatePosition($dataToUpdate, $cardId);
                $this->modelRepository->updateDownByOnePosition($card->task_column_id, $card->position);
            }
        });
    }

    public function updateCardPeriode(array $periode, int $cardId) : void {
        $this->modelRepository->update($periode, $cardId);
    }

    public function getCardById(int $taskCardId) : VTaskCardsLib {
        return $this->modelRepository->findLibById($taskCardId);
    }

    /**
     * getTaskCardById Récupère une carte avec tous les informations
     *
     * @param  mixed $taskCardId
     * @return VTaskCardFullInfo
     */
    public function getFullInfoTaskCardById(int $taskCardId) : VTaskCardFullInfo {
        return  $this->modelRepository->findFullInfoById($taskCardId);
    }

    /**
     * UpdateCardDescription Met à jour la description dans une carte
     *
     * @param  mixed $description
     * @param  mixed $taskCardId
     * @return void
     */
    public function updateCardDescription($description, $taskCardId) : void {
        $data['description'] = $description;
        $this->modelRepository->update($data, $taskCardId);
    }
    
    /**
     * AddNewTaskCard Ajoute une nouvelle cartes dans une colonne dans les tâches d'un projet
     *
     * @param  mixed $data
     * @return TaskCard
     */
    public function addNewTaskCard(array $data) : TaskCard {
        return $this->modelRepository->create($data);
    }
}