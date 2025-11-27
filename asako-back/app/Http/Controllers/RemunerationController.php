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
    private const ERROR_USER_ID_REQUIRED = 'Le Paramètres user_id est requis.';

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
        $year = $request->input('year') ?? $request->query('year');
        $month = $request->input('month') ?? $request->query('month');
        if (!$userId || !$year || !$month) {
            return $this->errorResponse("Paramètress manquants.", 422);
        }
        try {
            $paid = $this->remunerationService->isUserPaid($userId, $year, $month);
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
        $year = $request->input('year') ?? $request->query('year');
        $month = $request->input('month') ?? $request->query('month');
        if (!$userId || !$year || !$month) {
            return $this->errorResponse("Paramètress manquants.", 422);
        }
        try {
            $this->remunerationService->payUser($userId, $year, $month);
            return response()->json(['status' => 'paid']);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    public function unpay(Request $request): JsonResponse
    {
        $userId = $request->input('user_id');
        $year = $request->input('year') ?? $request->query('year');
        $month = $request->input('month') ?? $request->query('month');
        if (!$userId || !$year || !$month) {
            return $this->errorResponse("Paramètress manquants.", 422);
        }
        try {
            $this->remunerationService->unpayUser($userId, $year, $month);
            return response()->json(['status' => 'unpaid']);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }

    public function getAllPaid(Request $request): JsonResponse
    {
        $year = $request->input('year') ?? $request->query('year');
        $month = $request->input('month') ?? $request->query('month');
        if (!$year || !$month) {
            return $this->errorResponse("Paramètress manquants.", 422);
        }
        try {
            $data = $this->remunerationService->getAllPayments($year, $month);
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


    public function updateSalaireFixe(Request $request, $projectId, $userId): JsonResponse
    {
        try {
            $validated = $request->validate([
                'salaire' => 'required|numeric|min:0'
            ]);

            $this->remunerationService->updateOrCreateFixeSalary($projectId, $userId, $validated['salaire']);

            return response()->json(['message' => 'Salaire fixe mis à jour avec succès.']);
        } catch (ValidationException $e) {
            return $this->errorResponse('Données invalides : ' . $e->getMessage(), 422);
        } catch (Exception $e) {
            return $this->errorResponse(self::ERROR_INTERNAL, 500);
        }
    }


}
