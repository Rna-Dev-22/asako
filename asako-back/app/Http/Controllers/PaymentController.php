<?php

namespace App\Http\Controllers;

use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    protected $paymentService;

    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'student_id' => 'required|integer',
                'training_id' => 'required|integer',
                'promotion_id' => 'required|integer',
                'amount' => 'required|numeric|min:0.01',
                'payment_method' => 'nullable|string|max:50',
                'payment_note' => 'nullable|string|max:255',
                'project_id' => 'nullable|integer',
            ]);

            $payment = $this->paymentService->createPayment($validatedData);

            return response()->json([
                'message' => 'Paiement créé avec succès',
                'data' => $payment,
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Une erreur est survenue lors de la création du paiement.',
                'error_detail' => $e->getMessage(),
            ], 500);
        }
    }

    public function history(int $studentId, int $trainingId, int $promotionId)
    {
        try {
            $payments = $this->paymentService->getPaymentHistory($studentId, $trainingId, $promotionId);

            return response()->json([
                'message' => 'Historique des paiements récupéré avec succès',
                'data' => $payments,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la récupération de l\'historique des paiements.',
                'error_detail' => $e->getMessage(),
            ], 500);
        }
    }

    public function update(Request $request, int $id)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'nullable|string',
            'payment_note' => 'nullable|string',
        ]);

        try {
            $payment = $this->paymentService->updatePayment(
                $id,
                $validated
            );

            return response()->json([
                'message' => 'Paiement modifié avec succès.',
                'payment' => $payment,
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Paiement introuvable.',
            ], 404);

        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    public function getStudentsByPaymentStatus(Request $request, $trainingId, $promotionId): JsonResponse
    {
        try {
            $trainingId = (int) $trainingId;
            $promotionId = (int) $promotionId;
            $status = $request->query('status', 'all');
            $perPage = $request->query('per_page', 10);

            $result = $this->paymentService->getStudentsByPaymentStatus($trainingId, $promotionId, $status, $perPage);

            return response()->json([
                'training' => $result['training'],
                'students' => $result['students'],
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la récupération du statut des paiements.',
                'error_detail' => $e->getMessage(),
            ], 500);
        }
    }
}
