<?php

namespace App\Services;

use App\Models\StudentPayment;
use App\Repositories\PaymentRepository;
use App\Repositories\PromotionRepository;
use Illuminate\Support\Facades\Auth;

class PaymentService
{
    protected $paymentRepository;

    protected $promotionRepository;

    public function __construct(PaymentRepository $paymentRepository, PromotionRepository $promotionRepository)
    {
        $this->paymentRepository = $paymentRepository;
        $this->promotionRepository = $promotionRepository;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return StudentPayment
     */
    public function createPayment(array $data)
    {
        if ($data['amount'] <= 0) {
            throw new \Exception('Le montant doit être supérieur à zéro.');
        }

        $training = $this->promotionRepository->findById($data['promotion_id']);
        $trainingCost = $training->prix ?? 0;

        $totalPaid = $this->paymentRepository->getTotalPaid(
            $data['student_id'],
            $data['training_id'],
            $data['promotion_id']
        );
        $reste = $trainingCost - $totalPaid;

        if ($data['amount'] <= 0) {
            throw new \Exception('Le montant doit être supérieur à zéro.');
        }

        if ($data['amount'] > $reste) {
            throw new \Exception("Le total des paiements dépasse les frais de formation. Reste à payer : $reste Ar.");
        }

        $data['recorded_by'] = Auth::id();
        $data['payment_date'] = now();

        return $this->paymentRepository->create($data);
    }

    /**
     * @return \Illuminate\Support\Collection
     */
    public function getPaymentHistory(int $studentId, int $trainingId, int $promotionId): array
    {
        $payments = $this->paymentRepository->getPaymentHistory($studentId, $trainingId, $promotionId);
        $totalPaid = $this->paymentRepository->getTotalPaid($studentId, $trainingId, $promotionId);

        $training = $this->promotionRepository->findById($promotionId);
        $trainingCost = $training->prix ?? 0;

        $reste = max($trainingCost - $totalPaid, 0);

        return [
            'payments' => $payments,
            'total_paid' => $totalPaid,
            'training_cost' => $trainingCost,
            'reste' => $reste,
        ];
    }

    public function getStudentsByPaymentStatus(int $trainingId, int $promotionId, string $status, int $perPage = 10)
    {
        return $this->paymentRepository->findStudentsByPaymentStatus($trainingId, $promotionId, $status, $perPage);
    }

    public function updatePayment(int $paymentId, array $data): StudentPayment
    {
        // Récupérer le paiement existant
        $payment = $this->paymentRepository->findPaymentById($paymentId);

        // Vérifier que le montant est supérieur à zéro
        if ($data['amount'] <= 0) {
            throw new \Exception('Le montant doit être supérieur à zéro.');
        }

        // Récupérer le coût de la formation
        $promotion = $this->promotionRepository->findById(
            $payment->promotion_id
        );

        $trainingCost = $promotion->prix ?? 0;

        // Récupérer le total actuellement payé
        $totalPaid = $this->paymentRepository->getTotalPaid(
            $payment->student_id,
            $payment->training_id,
            $payment->promotion_id
        );

        $totalWithoutPayment = $totalPaid - $payment->amount;
        $reste = $trainingCost - $totalWithoutPayment;

        if ($data['amount'] > $reste) {
            throw new \Exception(
                "Le total des paiements dépasse les frais de formation. Montant maximum autorisé : $reste Ar."
            );
        }

        $updateData = [
            'amount' => $data['amount'],
            'payment_method' => $data['payment_method'] ?? null,
            'payment_note' => $data['payment_note'] ?? null,
        ];

        return $this->paymentRepository->update($payment, $updateData);
    }
}
