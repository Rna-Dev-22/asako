<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\FacebookPageRepository;
use Illuminate\Support\Facades\Auth;

class FacebookPageController extends Controller
{
    protected $facebookPageRepository;

    public function __construct(FacebookPageRepository $facebookPageRepository)
    {
        $this->facebookPageRepository = $facebookPageRepository;
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'page_id'            => 'required|string',
            'page_name'          => 'required|string',
            'page_access_token'  => 'required|string',
        ]);

        $userId = Auth::id();
        
        $this->facebookPageRepository->deleteByUser($userId);
        
        $page = $this->facebookPageRepository->store([
            'user_id' => $userId,
            'page_id' => $validated['page_id'],
            'page_name' => $validated['page_name'],
            'page_access_token' => $validated['page_access_token'],
        ]);

        return response()->json([
            'message' => 'Page Facebook enregistrée avec succès',
            'data'    => $page
        ], 201);
    }

    public function show()
    {
        $userId = Auth::id();
        $page = $this->facebookPageRepository->getByUser($userId);
        
        if (!$page) {
            return response()->json([
                'message' => 'Aucune page trouvée'
            ], 404);
        }
        
        return response()->json([
            'data' => $page
        ]);
    }

    public function destroy()
    {
        $userId = Auth::id();
        $deleted = $this->facebookPageRepository->deleteByUser($userId);
        
        return response()->json([
            'message' => 'Page déconnectée avec succès',
            'deleted' => $deleted
        ]);
    }
}
