<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\PaymentService;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    protected $paymentService;

    /**
     * Injection de dépendance du PaymentService.
     */
    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    /**
     * Stocke un nouveau paiement créé via l'API.
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'student_id' => 'required|integer',
                'training_id' => 'required|integer', 
                'amount' => 'required|numeric|min:0.01',
                'payment_date' => 'required|date_format:Y-m-d',
            ]);

            $payment = $this->paymentService->createPayment($validatedData);

            return response()->json([
                'message' => 'Paiement créé avec succès',
                'data' => $payment
            ], 201); 

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Une erreur est survenue lors de la création du paiement.',
                'error_detail' => $e->getMessage()
            ], 500);
        }
    }
}