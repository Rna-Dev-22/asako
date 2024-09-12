<?php

namespace App\Repositories;

use App\Models\TaskCardMember;
use Carbon\Carbon;

class TaskCardMemberRepository
{
    protected $model;

    public function __construct(TaskCardMember $model)
    {
        $this->model = $model;
    }

    public function create(array $data) : TaskCardMember {
        $taskCardMember = $this->model->where([
            'task_card_id' => $data['task_card_id'],
            'user_id' => $data['user_id']
        ])->first();
        if ($taskCardMember) {
            $taskCardMember->update(['deleted_at' => null]);
            return $taskCardMember;
        }
        return $this->model->create($data);
    }

    public function delete(int $taskCardId, int $userId) : void {
        $taskCardMember = $this->model->where([
            'task_card_id' => $taskCardId,
            'user_id' => $userId
        ])->first();
        $taskCardMember->update(['deleted_at' => Carbon::now()]);
    }

}