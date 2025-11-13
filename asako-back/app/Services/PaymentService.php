<?php

namespace App\Services;

use App\Models\StudentPayment;
use App\Repositories\PaymentRepository;

class PaymentService
{
    protected $paymentRepository;

    public function __construct(PaymentRepository $paymentRepository)
    {
        $this->paymentRepository = $paymentRepository;
    }

    /**
     * @param array 
     * @return StudentPayment
     */
    public function createPayment(array $data): StudentPayment
    {
        return $this->paymentRepository->create($data);
    }

    /**
     * @param int $studentId
     * @param int $trainingId
     * @return \Illuminate\Support\Collection
     */
    public function getPaymentHistory(int $studentId, int $trainingId)
    {
        return $this->paymentRepository->getPaymentHistory($studentId, $trainingId);
    }

    public function getStudentsByPaymentStatus(int $trainingId, string $status, int $perPage = 10)
    {
        return $this->paymentRepository->findStudentsByPaymentStatus($trainingId, $status, $perPage);
    }
}