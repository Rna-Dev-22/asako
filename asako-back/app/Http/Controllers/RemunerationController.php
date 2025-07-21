<?php

namespace App\Http\Controllers;

use App\Services\RemunerationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class RemunerationController extends Controller
{
    private RemunerationService $remunerationService;
    private const ERROR_INTERNAL = 'Erreur interne';
    private const ERROR_USER_ID_REQUIRED = 'Le paramètre user_id est requis.';

    public function __construct(RemunerationService $remunerationService)
    {
        $this->remunerationService = $remunerationService;
    }

    /**
     * Vérifie si un utilisateur est payé pour le mois en cours.
     */
    public function isPaid(Request $request): JsonResponse
    {
        $userId = $request->input('user_id');
        if (empty($userId)) {
            return $this->errorResponse(self::ERROR_USER_ID_REQUIRED, 422);
        }

        try {
            $paid = $this->remunerationService->isUserPaid($userId);
            return response()->json(['is_paid' => $paid]);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    /**
     * Marque un utilisateur comme payé.
     */
    public function pay(Request $request): JsonResponse
    {
        $userId = $request->input('user_id');
        if (empty($userId)) {
            return $this->errorResponse(self::ERROR_USER_ID_REQUIRED, 422);
        }

        try {
            $this->remunerationService->payUser($userId);
            return response()->json(['status' => 'paid']);
        } catch (Exception $e) {
            // Log::error($e); // à activer en production si besoin
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    /**
     * Annule le paiement d’un utilisateur.
     */
    public function unpay(Request $request): JsonResponse
    {
        $userId = $request->input('user_id');
        if (empty($userId)) {
            return $this->errorResponse(self::ERROR_USER_ID_REQUIRED, 422);
        }

        try {
            $this->remunerationService->unpayUser($userId);
            return response()->json(['status' => 'unpaid']);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    /**
     * Retourne la liste des utilisateurs payés pour le mois courant.
     */
    public function getAllPaid(): JsonResponse
    {
        try {
            $data = $this->remunerationService->getAllPayments();
            return response()->json($data);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    /**
     * Helper pour formater les erreurs.
     */
    private function errorResponse(string $message, int $code = 500): JsonResponse
    {
        return response()->json(['error' => $message], $code);
    }
    /**
     * Nettoie les rémunérations avec des points à zéro.
     */
    public function cleanZeroPoint(): JsonResponse
    {
        try {
            $this->remunerationService->cleanRemunerationsWithZeroPoints();
            return response()->json(['status' => 'Nettoyage effectué']);
        } catch (Exception $e) {
            return $this->errorResponse('Erreur lors du nettoyage', 500);
        }
    }

}
