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
     * @param array 
     * @return StudentPayment
     */
    public function createPayment(array $data)
    {
        $training = $this->promotionRepository->findById($data['promotion_id']);
        $trainingCost = $training->prix ?? 0;

        $totalPaid = $this->paymentRepository->getTotalPaid(
            $data['student_id'], 
            $data['training_id'], 
            $data['promotion_id']
        );
        $reste = $trainingCost - $totalPaid;

        if ($data['amount'] <= 0) {
            throw new \Exception("Le montant doit être supérieur à zéro.");
        }

        if ($data['amount'] > $reste) {
            throw new \Exception("Le montant dépasse le reste à payer ($reste).");
        }

        $data['recorded_by'] = Auth::id();
        $data['payment_date'] = now();

        return $this->paymentRepository->create($data);
    }

    /**
     * @param int $studentId
     * @param int $trainingId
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

    public function getStudentsByPaymentStatus(int $trainingId,int $promotionId, string $status, int $perPage = 10)
    {
        return $this->paymentRepository->findStudentsByPaymentStatus($trainingId,$promotionId, $status, $perPage);
    }
}