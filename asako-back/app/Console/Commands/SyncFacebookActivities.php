<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use App\Models\FacebookPage;
use App\Models\FacebookUser;
use App\Models\FacebookActivity;
use Carbon\Carbon;

class SyncFacebookActivities extends Command
{
    protected $signature = 'facebook:sync-activities {pageId}';
    protected $description = 'Synchronise les réactions et commentaires des clients sur la page Facebook';

    public function handle()
    {
        $pageId = $this->argument('pageId');
        $page = FacebookPage::where('page_id', $pageId)->firstOrFail();
        $token = $page->access_token;

        $this->info("Synchronisation de la page : {$page->name} ({$pageId})");

        $postsResponse = Http::get("https://graph.facebook.com/{$pageId}/posts", [
            'fields' => 'id',
            'access_token' => $token,
            'limit' => 25
        ]);

        if (!$postsResponse->successful()) {
            $this->error('Impossible de récupérer les posts');
            return 1;
        }

        $posts = $postsResponse->json('data') ?? [];

        if (empty($posts)) {
            $this->warn('Aucun post trouvé');
            return 0;
        }

        $total = 0;

        foreach ($posts as $post) {
            $postId = $post['id'];

            // Réactions
            $reactions = Http::get("https://graph.facebook.com/{$postId}/reactions", [
                'fields' => 'id,type',
                'access_token' => $token,
                'limit' => 100
            ])->json('data') ?? [];

            foreach ($reactions as $r) {
                $this->saveActivity($r['id'], $postId, 'reaction', $r['type']);
                $total++;
            }

            // Commentaires
            $comments = Http::get("https://graph.facebook.com/{$postId}/comments", [
                'fields' => 'from{id},message,created_time',
                'access_token' => $token,
                'limit' => 100
            ])->json('data') ?? [];

            foreach ($comments as $c) {
                if (!isset($c['from']['id'])) continue;
                $this->saveActivity(
                    $c['from']['id'],
                    $postId,
                    'comment',
                    null,
                    $c['message'] ?? '',
                    $c['created_time'] ?? now()
                );
                $total++;
            }
        }

        $this->info("Synchronisation terminée : {$total} activités enregistrées.");
        return 0;
    }

    private function saveActivity($psid, $postId, $type, $reaction = null, $comment = null, $time = null)
    {
        $fbUser = FacebookUser::where('facebook_id', $psid)->first();
        if (!$fbUser || !$fbUser->client_id) return;

        FacebookActivity::updateOrCreate(
            [
                'client_id' => $fbUser->client_id,
                'post_id' => $postId,
                'type' => $type
            ],
            [
                'facebook_user_id' => $psid,
                'reaction_type' => $reaction,
                'comment' => $comment,
                'created_at_fb' => $time ? Carbon::parse($time) : now()
            ]
        );
    }
}
