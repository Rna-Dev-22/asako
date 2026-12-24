<?php

namespace App\Repositories;

use App\Models\TaskCard;
use App\Models\VTaskCardFullInfo;
use App\Models\VTaskCardsLib;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TaskCardRepository
{
    protected $model;

    protected $vtaskCardLib;

    protected $vTaskCardFullInfo;

    public function __construct(TaskCard $model, VTaskCardsLib $vtaskCardLib, VTaskCardFullInfo $vTaskCardFullInfo)
    {
        $this->model = $model;
        $this->vtaskCardLib = $vtaskCardLib;
        $this->vTaskCardFullInfo = $vTaskCardFullInfo;
    }

    public function delete(int $cardId): void
    {
        $card = $this->model->find($cardId);
        $card->update(['deleted_at' => Carbon::now()]);
    }

    public function updatePositionBetweenTwoPosition($columnId, $min, $max, $increment = 1, ?int $exceptCardId = null): void
    {
        DB::statement(
            'UPDATE task_cards SET position = position + ? WHERE position BETWEEN ? AND ? AND task_column_id = ? AND id <> ?',
            [$increment, $min, $max, $columnId, $exceptCardId ?? 0]
        );
    }

    public function updateUpByOnePosition($columnId, $position): void
    {
        DB::statement(
            'UPDATE task_cards SET position = position + 1 WHERE position >= ? AND task_column_id = ?',
            [$position, $columnId]
        );
    }

    public function updateDownByOnePosition($columnId, $position): void
    {
        DB::statement(
            'UPDATE task_cards SET position = position - 1 WHERE position > ? AND task_column_id = ?',
            [$position, $columnId]
        );
    }

    /**
     * findById Recherche une carte par son identifiant
     *
     * @param  mixed  $taskCardId
     */
    public function findFullInfoById($taskCardId): VTaskCardFullInfo
    {
        return $this->vTaskCardFullInfo->find($taskCardId);
    }

    public function findLibById($cardId): VTaskCardsLib
    {
        return $this->vtaskCardLib->find($cardId);
    }

    public function findById($cardId): TaskCard
    {
        return $this->model->find($cardId);
    }

    /**
     * create Enregistre une nouvelle ligne dans task_card
     *
     * @param  mixed  $data
     */
    public function create(array $data): TaskCard
    {
        return $this->model->create($data);
    }

    /**
     * updateDescription Met à jour la description dans task_card
     *
     * @param  mixed  $description
     * @param  mixed  $taskCardId
     */
    public function update(array $data, int $taskCardId): void
    {
        $taskCard = $this->model->find($taskCardId);
        $taskCard->update($data);
    }

    public function updatePosition(array $data, int $taskCardId): void
    {
        DB::statement(
            'UPDATE task_cards SET position = ?, task_column_id = ? WHERE id = ?',
            [$data['position'], $data['task_column_id'], $taskCardId]
        );
    }
}
