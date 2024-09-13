<?php

namespace App\Services;

use App\Models\TaskCardComment;
use App\Models\VTaskCardCommentLib;
use App\Models\VTaskCardCommentsLib;
use App\Models\VTaskCardsLib;
use App\Repositories\TaskCardCommentRepository;
use Illuminate\Database\Eloquent\Collection;

class TaskCardCommentService
{
    protected $taskCardCommentRepository;

    public function __construct(TaskCardCommentRepository $taskCardCommentRepository)
    {
        $this->taskCardCommentRepository = $taskCardCommentRepository;
    }
    
    public function getCommentsByCard(int $cardId) : Collection {
        return $this->taskCardCommentRepository->findByCardId($cardId);
    }

    /**
     * addCommentToCard Ajoute un nouveau commentaire à une carte.
     *
     * @param  mixed $comment
     * @param  mixed $userId
     * @param  mixed $cardId
     * @return VTaskCardCommentsLib
     */
    public function addCommentToCard($comment, $userId, $cardId) : VTaskCardCommentsLib {
        $data = [
            'comment' => $comment['comment'],
            'send_at' => $comment['send_at'],
            'user_id' => $userId,
            'task_card_id' => $cardId
        ];
        return $this->taskCardCommentRepository->createAndReturnLibelled($data);
    }

    public function modifyCommentFromCard($comment, $commentId) : void {
        $data = [
            'comment' => $comment['comment'],
            'send_at' => $comment['send_at'],
        ];
        $this->taskCardCommentRepository->update($data, $commentId);
    }

    public function removeCommentFromCard($commentId) : void {
        $this->taskCardCommentRepository->delete($commentId);
    }

}