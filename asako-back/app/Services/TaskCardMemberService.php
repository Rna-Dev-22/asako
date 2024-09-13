<?php

namespace App\Services;

use App\Models\TaskCardMember;
use App\Repositories\TaskCardMemberRepository;

class TaskCardMemberService
{
    protected $taskCardMemberRepository;

    public function __construct(TaskCardMemberRepository $taskCardMemberRepository)
    {
        $this->taskCardMemberRepository = $taskCardMemberRepository;
    }

    public function addMemberToCard(int $userId, $cardId) : TaskCardMember {
        $data = [
            'task_card_id' => $cardId,
            'user_id' => $userId
        ];
        return $this->taskCardMemberRepository->create($data);
    }

    public function removeMemberFromCard(int $userId, int $cardId) : void {
        $this->taskCardMemberRepository->delete($cardId, $userId);
    }
}