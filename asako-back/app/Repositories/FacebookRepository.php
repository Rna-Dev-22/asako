<?php

namespace App\Repositories;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Models\FacebookPage;
use App\Models\FacebookUser;
use App\Models\FacebookMessage;

class FacebookRepository
{
    /**
     * Construit l’URL d’authentification OAuth Facebook
     */
    public function buildFacebookOAuthUrl(Request $request)
    {
        $projectId = $request->query('project_id');
        $fbAppId = config('services.facebook.client_id');
        $redirectUri = config('services.facebook.redirect');
        $scopes = 'pages_show_list,pages_messaging';
        $state = json_encode(['project_id' => $projectId]);

        $oauthUrl = "https://www.facebook.com/" . config('services.facebook.api_version') . "/dialog/oauth?" . http_build_query([
            'client_id' => $fbAppId,
            'redirect_uri' => $redirectUri,
            'state' => $state,
            'scope' => $scopes,
            'response_type' => 'code'
        ]);

        return redirect($oauthUrl);
    }

    /**
     * Gère le callback OAuth de Facebook
     */
    public function handleOAuthCallback(Request $request)
    {
        $code = $request->query('code');
        $state = json_decode($request->query('state'), true);
        $projectId = $state['project_id'] ?? null;

        if (!$code || !$projectId) {
            return response()->json(['error' => 'Code ou project_id manquant'], 400);
        }

        $fbAppId = config('services.facebook.client_id');
        $fbSecret = config('services.facebook.client_secret');
        $redirectUri = config('services.facebook.redirect');

        //Échanger le code contre un token
        $tokenResponse = Http::get("https://graph.facebook.com/" . config('services.facebook.api_version') . "/oauth/access_token", [
            'client_id' => $fbAppId,
            'client_secret' => $fbSecret,
            'redirect_uri' => $redirectUri,
            'code' => $code,
        ]);

        if (!$tokenResponse->successful()) {
            Log::error('Erreur OAuth Facebook : ' . $tokenResponse->body());
            return response()->json(['error' => 'Impossible de récupérer le token'], 500);
        }

        $userAccessToken = $tokenResponse['access_token'];

        //Récupérer les pages accessibles
        $pagesResponse = Http::get("https://graph.facebook.com/" . config('services.facebook.api_version') . "/me/accounts", [
            'access_token' => $userAccessToken,
        ]);

        if (!$pagesResponse->successful()) {
            Log::error('Erreur récupération Pages Facebook : ' . $pagesResponse->body());
            return response()->json(['error' => 'Impossible de récupérer les pages'], 500);
        }

        $pages = $pagesResponse['data'] ?? [];

        //Sauvegarder les pages en base
        foreach ($pages as $page) {
            FacebookPage::updateOrCreate(
                ['page_id' => $page['id'], 'project_id' => $projectId],
                [
                    'name' => $page['name'] ?? 'Unknown',
                    'access_token' => $page['access_token'] ?? '',
                    'is_connected' => true,
                    'metadata' => $page,
                ]
            );
        }

        //Rediriger vers le front
        return redirect(config('app.frontend_url') . '/projects/' . $projectId . '/facebook-pages');
    }

    /**
     * Synchroniser les conversations d’une page Facebook
     */
    public function syncConversations($pageId)
    {
        $page = FacebookPage::where('page_id', $pageId)->first();

        if (!$page) {
            return ['error' => 'Page non trouvée'];
        }

        $url = "https://graph.facebook.com/" . config('services.facebook.api_version') .
            "/{$pageId}/conversations?fields=participants,messages{message,from,created_time}&access_token={$page->access_token}";

        $response = Http::get($url);

        if (!$response->successful()) {
            return ['error' => 'Erreur récupération conversations : ' . $response->body()];
        }

        $conversations = $response->json()['data'] ?? [];

        foreach ($conversations as $conv) {
            $participants = $conv['participants']['data'] ?? [];
            foreach ($participants as $p) {
                FacebookUser::updateOrCreate(
                    ['fb_user_id' => $p['id']],
                    ['name' => $p['name'] ?? 'Utilisateur inconnu']
                );
            }

            $messages = $conv['messages']['data'] ?? [];
            foreach ($messages as $m) {
                FacebookMessage::updateOrCreate(
                    ['message_id' => $m['id'] ?? Str::uuid()],
                    [
                        'page_id' => $pageId,
                        'sender_id' => $m['from']['id'] ?? null,
                        'message' => $m['message'] ?? '',
                        'is_read' => false,
                        'created_at' => $m['created_time'] ?? now(),
                    ]
                );
            }
        }

        return [
            'status' => 'success',
            'message' => 'Synchronisation terminée',
            'total_conversations' => count($conversations),
        ];
    }
}
