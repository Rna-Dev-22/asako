<?php

namespace App\Http\Controllers;

use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Bus\DispatchesJobs;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller as BaseController;

class Controller extends BaseController
{
    use AuthorizesRequests, DispatchesJobs, ValidatesRequests;

    protected function responseWithError(string $message = 'Erreur du serveur', Exception $exception = null, int $status = 500) : JsonResponse {
        return response()->json([
            'message' => $message,
            'error' => $exception->getMessage(),
            'error_details' => $exception
        ], $status);
    }

    protected function responseWithErrorAndDefaultMessage(Exception $exception = null, int $status = 500) : JsonResponse {
        if (config('app.debug')) {
            return response()->json([
                'error' => 'Erreur d\'exception',
                'message' => $exception->getMessage(),
                'trace' => $exception->getTraceAsString()
            ], $status);
        } else {
            return response()->json([
                'error' => 'Erreur interne du serveur',
                'message' => 'Une erreur est survenue, veuillez réessayer plus tard.'
            ], $status);
        }
    }
}
