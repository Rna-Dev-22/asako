<?php

namespace App\Http\Controllers;

use App\Services\NotificationService;
use Exception;

class NotificationController extends ConnectedController
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService) {
        $this->notificationService = $notificationService;
    }

    public function getUserNotification() {
        try {
            $data = $this->notificationService->getUsersNotifications(auth()->id());
            return response()->json($data);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function markAsRead($id) {
        try {
            $this->notificationService->markAsRead((int) $id, auth()->id());
            return response()->json(['success' => true]);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }

    public function markAllAsRead() {
        try {
            $this->notificationService->markAllAsRead(auth()->id());
            return response()->json(['success' => true]);
        } catch (Exception $e) {
            return $this->responseWithErrorAndDefaultMessage($e);
        }
    }
}