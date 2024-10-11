<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Google\Auth\Credentials\ServiceAccountCredentials;
use Google\Auth\ApplicationDefaultCredentials;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmService
{

    public function notify(string $deviceToken, array $notification) {
        $token = $this->getAccessToken();
        $fcmProjectId = env('FCM_PROJECT_ID');
    
        $response = Http::withToken($token)->post('https://fcm.googleapis.com/v1/projects/'.$fcmProjectId.'/messages:send', [
            'message' => [
                'token' => $deviceToken, 
                'notification' => $notification
            ],
        ]);

        return $response->json();
    }

    public function getAccessToken()
    {
        $path = storage_path('app/firebase-service-account.json');
        
        // Charger les informations d'identification du compte de service
        $scopes = ['https://www.googleapis.com/auth/firebase.messaging'];
    
        $credentials = new ServiceAccountCredentials($scopes, $path);
    
        // Obtenir le jeton d'accès
        $credentials->fetchAuthToken();
    
        return $credentials->getLastReceivedToken()['access_token'];
    }
}