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

    public function getAccessToken()
    {
        $path = storage_path('app/firebase-service-account.json');
        $scopes = ['https://www.googleapis.com/auth/firebase.messaging'];

        $credentials = new ServiceAccountCredentials($scopes, $path);

        $credentials->fetchAuthToken();

        return $credentials->getLastReceivedToken()['access_token'];
    }

}