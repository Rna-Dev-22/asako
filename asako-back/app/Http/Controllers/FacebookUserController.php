<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\FacebookUserRepository;
use Illuminate\Support\Facades\Http;

class FacebookUserController extends Controller
{
    protected $repo;

    public function __construct(FacebookUserRepository $repo)
    {
        $this->repo = $repo;
    }

    // Lister les utilisateurs Facebook (avec dernier message)
    public function index()
    {
        $users = $this->repo->getAllWithLastMessage();
        return response()->json($users);
    }

    // Afficher l’historique des messages d’un utilisateur
    public function show($id)
    {
        $userData = $this->repo->getUserWithMessages($id);
        return response()->json($userData);
    }

    // Envoyer un message depuis Asa’ko
    public function sendMessage(Request $request, $id)
    {
        $request->validate(['message' => 'required|string']);
        $result = $this->repo->sendMessageToUser($id, $request->message);

        if ($result['success']) {
            return response()->json(['success' => true]);
        }

        return response()->json(['error' => $result['error']], 500);
    }

    // Ajouter un utilisateur Facebook comme client Asa'ko
    public function addToClient($projectId, $facebookUserId)
    {
        $result = $this->repo->addFacebookUserToClient($projectId, $facebookUserId);
        return response()->json($result);
    }
}
