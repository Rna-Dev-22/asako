<?php

namespace App\Http\Controllers;

use Google\Auth\Credentials\ServiceAccountCredentials;
use Illuminate\Http\Request;
use Google\Client as GoogleClient;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmController extends Controller
{
    public function updateDeviceToken(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
        ]);
        $request->user()->update(['fcm_token' => $request->token]);
        return response()->json(['message' => 'Device token updated successfully']);
    }

    // Cette méthode envoie la notification FCM
    public function sendFcmNotification()
    {
        try {
            // Récupérer le Bearer Token
            $token = $this->getAccessToken();
            $fcmProjectId = env('FCM_PROJECT_ID');

            // Token de l'appareil destinataire (à remplacer par un vrai token de périphérique)
            $deviceToken = 'exp5xzSlQmS3qCmHltqtAm:APA91bGH7oSehzkXIbJ_5KXegCkNmoo7IdPjcRIEUDZ4cW-EH159fiumsdN1OR2foasC7wC_f94GVeLXCb7Ltn9yQWCeBDBNG7To8olyONKzXx8D0UqyJQ_Oz743owhVhTdFDWhEtKPM'; 

            // Envoyer une notification via FCM
            $response = Http::withToken($token)->post('https://fcm.googleapis.com/v1/projects/'.$fcmProjectId.'/messages:send', [
                'message' => [
                    'token' => $deviceToken,
                    'notification' => [
                        'title' => 'Test Notification',
                        'body'  => 'Ceci est un test de notification.',
                    ],
                ],
            ]);

            // Vérifiez la réponse de l'API FCM
            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Notification envoyée avec succès.',
                    'response' => $response->json(),
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Échec de l\'envoi de la notification.',
                    'response' => $response->json(),
                ]);
            }
        } catch (\Exception $e) {
            // En cas d'erreur
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ]);
        }
    }

    public function getAccessToken()
    {
        $path = storage_path('app/firebase-service-account.json');
        $scopes = ['https://www.googleapis.com/auth/firebase.messaging'];

        $credentials = new ServiceAccountCredentials($scopes, $path);

        // Récupérer le jeton d'accès
        $credentials->fetchAuthToken();

        return $credentials->getLastReceivedToken()['access_token'];
    }

    public function testFcmToken()
    {
        try {
            $token = $this->getAccessToken();
            
            // Retourner le token pour vérifier qu'il est bien généré
            return response()->json([
                'success' => true,
                'token' => $token,
            ]);
        } catch (\Exception $e) {
            // En cas d'erreur, retourner le message d'erreur
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ]);
        }
    }
}