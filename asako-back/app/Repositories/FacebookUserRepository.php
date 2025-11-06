<?php

namespace App\Repositories;

use App\Models\FacebookUser;
use App\Models\FacebookMessage;
use App\Models\FacebookPage;
use App\Models\ShopClient;
use Illuminate\Support\Facades\Http;

class FacebookUserRepository
{
    /**
     * Liste les utilisateurs Facebook avec leurs derniers messages
     */
    public function getAllWithLastMessage()
    {
        $pageIds = FacebookPage::pluck('page_id')->toArray();
        $page = FacebookPage::first();

        $users = FacebookUser::whereNotIn('facebook_id', $pageIds)
            ->with(['messages' => function ($q) {
                $q->latest('created_time');
            }])
            ->get();

        $users = $users->map(function ($user) use ($page) {
            $conversationId = FacebookMessage::where('facebook_user_id', $user->id)
                ->orderBy('created_time', 'desc')
                ->value('conversation_id');

            $lastMsg = $conversationId
                ? FacebookMessage::where('conversation_id', $conversationId)
                    ->orderBy('created_time', 'desc')
                    ->first()
                : null;

            $user->last_message = $lastMsg;

            $user->unread_count = FacebookMessage::where('conversation_id', $conversationId ?? 0)
                ->where('sender_type', 'user')
                ->where('status', 'received')
                ->count();

            $user->nom = $user->nom ?? 'Anonyme';

            $user->client_exists = $user->client_id
                ? ShopClient::where('id', $user->client_id)->exists()
                : false;

            return $user;
        })->sortByDesc(fn($u) => $u->last_message?->created_time);

        return $users->values();
    }

    /**
     * Récupère les messages d’un utilisateur
     */
    public function getUserWithMessages($id)
    {
        $user = FacebookUser::findOrFail($id);
        $conversationId = FacebookMessage::where('facebook_user_id', $user->id)->value('conversation_id');

        $messages = $conversationId
            ? FacebookMessage::where('conversation_id', $conversationId)
                ->orderBy('created_time', 'asc')
                ->get()
            : collect();

        if ($conversationId) {
            FacebookMessage::where('conversation_id', $conversationId)
                ->where('sender_type', 'user')
                ->update(['status' => 'read']);
        }

        return [
            'id' => $user->id,
            'facebook_id' => $user->facebook_id,
            'nom' => $user->nom ?? 'Anonyme',
            'prenom' => $user->prenom,
            'profile_pic' => $user->profile_pic,
            'messages' => $messages,
        ];
    }

    /**
     * Envoie un message à un utilisateur Facebook
     */
    public function sendMessageToUser($id, $message)
    {
        $user = FacebookUser::findOrFail($id);
        $page = FacebookPage::first();

        $response = Http::post(
            "https://graph.facebook.com/" . config('services.facebook.api_version') . "/me/messages",
            [
                'recipient' => ['id' => $user->facebook_id],
                'message' => ['text' => $message],
                'access_token' => $page->access_token ?? config('services.facebook.page_access_token'),
            ]
        );

        if ($response->successful()) {
            FacebookMessage::create([
                'facebook_user_id' => $user->id,
                'conversation_id' => null,
                'message' => $message,
                'sender_type' => 'page',
                'status' => 'sent',
                'created_time' => now(),
            ]);

            return ['success' => true];
        }

        return ['success' => false, 'error' => $response->body()];
    }

    /**
     * Ajoute un utilisateur Facebook comme client Asa’ko
     */
    public function addFacebookUserToClient($projectId, $facebookUserId)
    {
        $facebookUser = FacebookUser::findOrFail($facebookUserId);

        if ($facebookUser->client_id) {
            $clientExists = ShopClient::where('id', $facebookUser->client_id)->exists();

            if ($clientExists) {
                return [
                    'success' => true,
                    'message' => 'Ce client est déjà ajouté dans Asako.',
                    'client' => $facebookUser->client,
                    'already_added' => true,
                ];
            } else {
                $facebookUser->client_id = null;
                $facebookUser->save();
            }
        }

        $client = ShopClient::create([
            'project_id' => $projectId,
            'nom' => $facebookUser->nom ?? $facebookUser->prenom ?? 'Inconnu',
            'facebook_user_id' => $facebookUser->id,
            'email' => $facebookUser->email ?? null,
            'telephone' => $facebookUser->telephone ?? null,
            'adresse' => $facebookUser->adresse ?? null,
        ]);

        $facebookUser->client_id = $client->id;
        $facebookUser->save();

        return [
            'success' => true,
            'message' => 'Utilisateur Facebook ajouté en tant que client Asako.',
            'client' => $client,
            'already_added' => false,
        ];
    }
}
