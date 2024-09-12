<?php

namespace App\Services;

use App\Models\TaskCardAttachment;
use App\Repositories\TaskCardAttachmentRepository;
use Illuminate\Database\Eloquent\Collection;

class TaskCardAttachmentService
{
    protected $taskCardAttachmentRepository;

    public function __construct(TaskCardAttachmentRepository $taskCardAttachmentRepository)
    {
        $this->taskCardAttachmentRepository = $taskCardAttachmentRepository;
    }

    public function removeAttachment(int $attachmentId) : void {
        $this->taskCardAttachmentRepository->delete($attachmentId);
    }

    public function getAttachmentByPath(string $path) : TaskCardAttachment {
        return $this->taskCardAttachmentRepository->findByPath($path);
    }

    public function getAttachmentsByCard(int $cardId) : Collection {
        return $this->taskCardAttachmentRepository->findByCardId($cardId);
    }

    public function addAttachmentToCard(array $data, int $cardId) : TaskCardAttachment {
        $data['task_card_id'] = $cardId;
        return $this->taskCardAttachmentRepository->create($data);
    }

}