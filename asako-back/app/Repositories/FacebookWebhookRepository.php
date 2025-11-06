<?php

namespace App\Repositories;

use App\Models\FacebookUser;
use App\Models\FacebookMessage;
use App\Models\FacebookPage;

class FacebookWebhookRepository
{
    /**
     * Récupère la page Facebook associée
     */
    public function getPage()
    {
        return FacebookPage::first();
    }

    /**
     * Récupère ou crée un utilisateur Facebook selon son ID
     */
    public function getOrCreateUser($facebookId, $nom = 'Client Messenger')
    {
        return FacebookUser::firstOrCreate(
            ['facebook_id' => $facebookId],
            ['nom' => $nom]
        );
    }

    /**
     * Crée un message reçu depuis Messenger
     */
    public function createMessage($userId, $pageId, $message, $senderType)
    {
        return FacebookMessage::create([
            'facebook_user_id' => $userId,
            'facebook_page_id' => $pageId,
            'message' => $message,
            'sender_type' => $senderType,
            'status' => 'received',
            'created_time' => now(),
        ]);
    }

    /**
     * Met à jour la date du dernier message pour un utilisateur
     */
    public function updateLastMessage($user)
    {
        $user->update(['last_message_at' => now()]);
    }
}
