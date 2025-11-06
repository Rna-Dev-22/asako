<?php

namespace App\Repositories;

use App\Models\FacebookActivity;

class FacebookActivityRepository
{
    /**
     * Récupère les activités Facebook d’un client
     */
    public function getByClient($clientId, $limit = 200)
    {
        return FacebookActivity::where('client_id', $clientId)
            ->orderBy('created_at_fb', 'desc')
            ->take($limit)
            ->get();
    }
}
