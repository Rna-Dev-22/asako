<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use App\Models\FacebookPage;
use App\Models\FacebookUser;
use App\Models\FacebookMessage;

class FacebookSyncCommand extends Command
{
    /**
     * Nom de la commande (php artisan facebook:sync {pageId})
     */
    protected $signature = 'facebook:sync {pageId}';

    /**
     * Description
     */
    protected $description = 'Synchronise les conversations d’une page Facebook et les stocke en base';

    /**
     * Exécution de la commande
     */
    public function handle()
    {
        $pageId = $this->argument('pageId');
        $page = FacebookPage::where('page_id', $pageId)->first();

        if (!$page) {
            $this->error("Page non trouvée en base ({$pageId})");
            return 1;
        }

        $accessToken = $page->access_token;

        $this->info("🔄 Synchronisation de la page : {$page->name} ({$pageId})");

        $url = "https://graph.facebook.com/" . config('services.facebook.api_version') .
               "/{$pageId}/conversations?fields=participants,messages{message,from,created_time}&access_token={$accessToken}";

        $response = Http::get($url);

        if (!$response->successful()) {
            $this->error("❌ Erreur : " . $response->body());
            return 1;
        }

        $conversations = $response->json()['data'] ?? [];
        $totalMessages = 0;

        foreach ($conversations as $conv) {
            // Sauvegarde des utilisateurs
            $participants = $conv['participants']['data'] ?? [];
            foreach ($participants as $p) {
                FacebookUser::updateOrCreate(
                    ['facebook_id' => $p['id']],
                    ['name' => $p['name'] ?? 'Utilisateur inconnu']
                );
            }

            // Sauvegarde des messages
            $messages = $conv['messages']['data'] ?? [];
            foreach ($messages as $m) {
            $senderId = $m['from']['id'] ?? null;
            $facebookUser = FacebookUser::updateOrCreate(
            ['facebook_id' => $senderId],
            ['nom' => $m['from']['name'] ?? 'Utilisateur inconnu']
    );

        FacebookMessage::updateOrCreate(
            [
                'facebook_user_id' => $facebookUser->id,
                'facebook_page_id' => $page->id,
                'conversation_id'  => $conv['id'],
                'created_time'     => $m['created_time'] ?? now(),
            ],
            [
                'message'     => $m['message'] ?? '',
                'sender_type' => $senderId === $page->page_id ? 'page' : 'user',
                'status'      => 'received',
            ]
        );
        $totalMessages++;
}

    }

        $this->info("✅ Synchronisation terminée : {$totalMessages} messages enregistrés.");
        return 0;
    }
}
