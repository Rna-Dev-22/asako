<?php

namespace App\Repositories;

use App\Models\Notification;
use App\Models\VNotificationsLib;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class NotificationRepository
{
    protected $model;
    protected $vNotificationslib;

    public function __construct(Notification $model, VNotificationsLib $vNotificationsLib)
    {
        $this->model = $model;
        $this->vNotificationslib = $vNotificationsLib;
    }

    public function create(array $data) : Notification {
        $data['created_at'] = $data['created_at'] ?? now();
        return $this->model->create($data);
    }

    public function findByUserId(int $userId) : Collection {
        return $this->vNotificationslib->where('user_id', $userId)
        ->orderBy('created_at', 'desc')
        ->limit(Notification::NOTIFICATION_PAGINATION)
        ->get();
    }

    public function findByUserIdAndProjectId (int $userId, int $projectId) : LengthAwarePaginator {
        return $this->vNotificationslib->where([
            'user_id' => $userId,
            'project_id' => $projectId
        ])->paginate(Notification::NOTIFICATION_PAGINATION);
    }

    public function markAsRead(int $notificationId, int $userId): void
    {
        $this->model->where('id', $notificationId)
            ->where('user_id', $userId)
            ->update(['is_read' => true]);
    }

    public function markAllAsRead(int $userId): void
    {
        $this->model->where('user_id', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true]);
    }

    public function delete(int $notificationId, int $userId): void
    {
        $this->model->where('id', $notificationId)
            ->where('user_id', $userId)
            ->delete();
    }

    public function deleteAll(int $userId): void
    {
        $this->model->where('user_id', $userId)->delete();
    }

}