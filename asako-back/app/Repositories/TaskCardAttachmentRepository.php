<?php

namespace App\Repositories;

use App\Models\TaskCardAttachment;
use App\Models\VTaskCardAttachmentsLib;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class TaskCardAttachmentRepository
{
    protected $model;
    protected $modelLib;

    public function __construct(
        TaskCardAttachment $model,
        VTaskCardAttachmentsLib $modelLib)
    {
        $this->model = $model;
        $this->modelLib = $modelLib;
    }

    public function delete(int $attachementId) : void {
        $attachment = $this->model->find($attachementId);
        $attachment->update(['deleted_at' => Carbon::now()]);
    }

    public function findByPath(string $path) : TaskCardAttachment {
        return $this->model->where('attachment', $path)->first();
    }

    public function findByCardId(int $cardId) : Collection {
        return $this->modelLib->where(['task_card_id' => $cardId])
        ->orderBy('send_at', 'desc')
        ->get();
    }

    public function create(array $data)  : TaskCardAttachment {
        return $this->model->create($data);
    }

    public function findByProjectId(int $projectId) : Collection {
        return $this->model->where(['project_id', $projectId])->get();
    }
}