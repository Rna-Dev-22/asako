<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class FileService
{

    protected $taskService;

    public function __construct(TaskService $taskService) {
        $this->taskService = $taskService;
    }

    public function getFilesUrl(string $filepath)
    {
        return $url = Storage::disk('s3')->temporaryUrl(
            $filepath,
            now()->addMinutes(5)
        );
    }

    public function downloadFiles(string $filePath)
    {
        $attachment = $this->taskService->getAttachmentByPath($filePath);
        if (Storage::disk('s3')->exists($filePath)) {
            return Storage::disk('s3')->download($filePath, $attachment->filename);
        }
    }
}