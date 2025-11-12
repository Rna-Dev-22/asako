<?php

namespace App\Services;

use App\Models\StudentPayment;
use App\Repositories\PaymentRepository;

class PaymentService
{
    protected $paymentRepository;

    /**
     * Injection de dépendance du PaymentRepository.
     */
    public function __construct(PaymentRepository $paymentRepository)
    {
        $this->paymentRepository = $paymentRepository;
    }

    /**
     * Coordonne la création d'un paiement après vérification métier (s'il y en avait).
     *
     * @param array $data Les données du paiement.
     * @return StudentPayment
     */
    public function createPayment(array $data): StudentPayment
    {
        return $this->paymentRepository->create($data);
    }
}