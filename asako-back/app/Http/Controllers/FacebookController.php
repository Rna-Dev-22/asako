<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\FacebookRepository;

class FacebookController extends Controller
{
    protected $repo;

    public function __construct(FacebookRepository $repo)
    {
        $this->repo = $repo;
    }

    // Redirige vers Facebook pour l’OAuth
    public function redirectToFacebook(Request $request)
    {
        return $this->repo->buildFacebookOAuthUrl($request);
    }

    // Callback OAuth Facebook
    public function handleFacebookCallback(Request $request)
    {
        return $this->repo->handleOAuthCallback($request);
    }

    // Synchronisation des conversations
    public function syncConversations($pageId)
    {
        $result = $this->repo->syncConversations($pageId);
        return response()->json($result);
    }
}
