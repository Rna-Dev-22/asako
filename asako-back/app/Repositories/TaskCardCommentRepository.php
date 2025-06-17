<?php

namespace App\Repositories;

use App\Models\TaskCardComment;
use App\Models\VTaskCardCommentsLib;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class TaskCardCommentRepository
{
    protected $model;
    protected $modelLib;

    public function __construct(TaskCardComment $model, VTaskCardCommentsLib $modelLib)
    {
        $this->model = $model;
        $this->modelLib = $modelLib;
    }

    public function findByCardId(int $cardId) : Collection {
        return $this->modelLib
        ->where('task_card_id', $cardId)
        ->where('deleted_at', null)
        ->orderBy('send_at', 'desc')
        ->get();
    }

    public function createAndReturnLibelled(array $data) : VTaskCardCommentsLib {
        $comment = $this->model->create($data);
        return $this->modelLib->find($comment->id);
    }
    
    /**
     * create Enregistre une ligne dand task_card_comments
     *
     * @param  mixed $data
     * $data = ['user_id', 'task_card_id', 'comment']
     * 
     * @return TaskCardComment
     */
    public function create(array $data) : TaskCardComment {
        return $this->model->create($data);
    }

    public function update(array $data, int $commentId) : void {
        $comment = $this->model->find($commentId);
        $comment->update($data);
    }

    public function delete(int $commentId) : void {
        $comment = $this->model->find($commentId);
        $comment->update(['deleted_at' => Carbon::now()]);
    }
}