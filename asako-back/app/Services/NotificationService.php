<?php

namespace App\Services;

use App\Models\Notification;
use App\Repositories\NotificationRepository;
use Google\Service\Directory\Resource\Members;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    protected $notificationRepository;
    protected $taskCardService;
    protected $userService;
    protected $fcmService;
    final const NEW_COMMENT = '{{username}} a écrit un nouveau commentaire dans la carte {{cardname}}';
    final const NEW_DESCRIPTION = '{{username}} a changé la description de la carte {{cardname}}';
    final const NEW_ATTACHMENT = '{{username}} a ajouté une nouvelle pièce jointe dans la carte {{cardname}}';
    final const ATTRIBUTE = '{{username}} a ajouté un nouveau membre à la carte {{cardname}}';
    final const NEW_DEADLINE = '{{username}} a ajouté une date d\'échéance à la carte {{cardname}}';
    final const MOVED_CARD = '{{username}} a deplacé la carte {{cardname}}';

    public function __construct(NotificationRepository $notificationRepository, TaskCardService $taskCardService, UserService $userService, FcmService $fcmService)
    {
        $this->notificationRepository = $notificationRepository;
        $this->taskCardService = $taskCardService;
        $this->userService = $userService;
        $this->fcmService = $fcmService;
    }

    public function addNotification(array $data, int $userId, int $projectId) : Notification {
        $data['user_id'] = $userId;
        $data['project_id'] = $projectId;
        return $this->notificationRepository->create($data);
    }

    public function getUsersNotifications(int $userId) : Collection {
        return $this->notificationRepository->findByUserId($userId);
    }



    public function getAttributionMemberNotif(int $cardId) : array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Nouveau membre';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::ATTRIBUTE);
        return $this->getNotifFormat($title, $body);
    }

    public function notifyMembers (int $projectId, int $cardId, array $notifications): void {
        $members = $this->userService->getUserInCard($cardId);
        foreach ($members as $member) {
            $cond = $member->fcm_token && $member->user_id !== auth()->id() ? true : false;
            if ($cond) {
                $this->fcmService->notify($member->fcm_token, $notifications);
                $this->addNotification($notifications, $member->user_id, $projectId);
            }
        }     
    }

    public function getCardMovedNotif ($cardId): array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Mouvement de carte';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::MOVED_CARD);
        return $this->getNotifFormat($title, $body);
    }

    public function getNewDeadlineNotif ($cardId): array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Nouvelle Description';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::NEW_DEADLINE);
        return $this->getNotifFormat($title, $body);
    }

    public function getNewAttachmentNotif ($cardId): array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Nouvelle pièce jointe';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::NEW_ATTACHMENT);
        return $this->getNotifFormat($title, $body);
    }

    public function getNewDescriptionNotif ($cardId): array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Nouvelle Description';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::NEW_DESCRIPTION);
        return $this->getNotifFormat($title, $body);
    }

    public function getNewCommentsNotif ($cardId): array {
        $cardname = $this->getCardName($cardId);
        $username = $this->getUserName();
        $title = 'Nouveau Commentaire';
        $body = str_replace(['{{username}}', '{{cardname}}'], [$username, $cardname], $this::NEW_COMMENT);
        return $this->getNotifFormat($title, $body);
    }



    protected function getNotifFormat ($title, $body): array {
        return [
            'title' => $title,
            'body' => $body
        ];
    }

    protected function getCardName ($cardId): string {
        return $this->taskCardService->getCardById($cardId)->name;
    }

    protected function getUserName (): string {
        $user = auth()->user();
        return $user->first_name . ' ' . $user->last_name;
    }

    public function markAsRead(int $notificationId, int $userId): void
    {
        $this->notificationRepository->markAsRead($notificationId, $userId);
    }

    public function markAllAsRead(int $userId): void
    {
        $this->notificationRepository->markAllAsRead($userId);
    }

    public function deleteNotification(int $notificationId, int $userId): void
    {
        $this->notificationRepository->delete($notificationId, $userId);
    }

    public function deleteAllNotifications(int $userId): void
    {
        $this->notificationRepository->deleteAll($userId);
    }
}