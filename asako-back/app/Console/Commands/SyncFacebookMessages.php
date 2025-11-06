<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use App\Models\FacebookPage;
use App\Models\FacebookUser;
use App\Models\FacebookMessage;
use Illuminate\Support\Facades\Log;

class SyncFacebookMessages extends Command
{
    protected $signature = 'facebook:sync-messages {page_id?}';
    protected $description = 'Synchronise les messages de Facebook Messenger dans la DB';

    public function handle()
    {
        $pageId = $this->argument('page_id');

        // Récupérer la page si page_id fourni, sinon toutes les pages
        $pagesQuery = FacebookPage::query();
        if ($pageId) {
            $pagesQuery->where('page_id', $pageId);
        }

        $pages = $pagesQuery->get();

        foreach ($pages as $page) {
            $this->info("Synchronisation de la page : {$page->name} ({$page->page_id})");

            $accessToken = $page->access_token;

            // 1️⃣ Récupérer les conversations
            $response = Http::get("https://graph.facebook.com/v21.0/{$page->page_id}/conversations", [
                'fields' => 'participants,messages{message,from,created_time}',
                'access_token' => $accessToken,
            ]);

            if (!$response->successful()) {
                Log::error("Erreur récupération conversations : " . $response->body());
                continue;
            }

            $conversations = $response->json('data', []);

            foreach ($conversations as $conversation) {
                // Chaque conversation peut avoir plusieurs participants
                $participants = $conversation['participants']['data'] ?? [];

                foreach ($participants as $participant) {
                    // Ignorer la page elle-même
                    if ($participant['id'] == $page->page_id) {
                        continue;
                    }

                    // Créer ou récupérer l'utilisateur
                    $fbUser = FacebookUser::updateOrCreate(
                        ['facebook_id' => $participant['id']],
                        ['nom' => $participant['name'] ?? null]
                    );

                    // Créer les messages
                    $messages = $conversation['messages']['data'] ?? [];
                    foreach ($messages as $msg) {
                        FacebookMessage::updateOrCreate(
                            [
                                'conversation_id' => $conversation['id'],
                                'facebook_user_id' => $fbUser->id,
                                'created_time' => $msg['created_time'],
                            ],
                            [
                                'message' => $msg['message'] ?? null,
                                'sender_type' => $msg['from']['id'] == $page->page_id ? 'page' : 'user',
                                'status' => 'received'
                            ]
                        );
                    }
                }
            }

            $this->info("Synchronisation terminée pour la page : {$page->name}");
        }

        $this->info("Toutes les pages ont été synchronisées !");
    }
}
