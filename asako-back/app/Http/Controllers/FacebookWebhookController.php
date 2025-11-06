<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Repositories\FacebookWebhookRepository;

class FacebookWebhookController extends Controller
{
    protected $repository;

    public function __construct(FacebookWebhookRepository $repository)
    {
        $this->repository = $repository;
    }

    public function verify(Request $request)
    {
        $verify_token = env('FB_WEBHOOK_VERIFY_TOKEN');
        Log::info('Vérification webhook : ', $request->all());

        if ($request->hub_mode === 'subscribe' && $request->hub_verify_token === $verify_token) {
            return response($request->hub_challenge, 200);
        }

        return response('Token invalide', 403);
    }

    public function receive(Request $request)
    {
        Log::info('Payload reçu de Facebook : ', $request->all());

        if (!isset($request['entry'][0]['messaging'][0])) {
            return response('Aucun message détecté', 200);
        }

        $messaging = $request['entry'][0]['messaging'][0];
        $senderId = $messaging['sender']['id'] ?? null;
        $recipientId = $messaging['recipient']['id'] ?? null;
        $messageText = $messaging['message']['text'] ?? null;

        if (!$senderId || !$recipientId || !$messageText) {
            return response('Message incomplet', 200);
        }

        $page = $this->repository->getPage();
        $pageId = $page->page_id ?? $recipientId;

        // Détection du type d’expéditeur
        if ($senderId === $pageId) {
            $user = $this->repository->getOrCreateUser($recipientId);
            $senderType = 'page';
        } else {
            $user = $this->repository->getOrCreateUser($senderId);
            $senderType = 'user';
        }

        // Enregistrer le message
        $this->repository->createMessage($user->id, $page->id ?? null, $messageText, $senderType);

        // Mettre à jour la date du dernier message
        $this->repository->updateLastMessage($user);

        return response('EVENT_RECEIVED', 200);
    }
}
