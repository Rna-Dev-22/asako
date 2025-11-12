<?php

namespace App\Services;

use App\Repositories\StudentPaymentRepository;
use Illuminate\Validation\ValidationException;

class TrainingPaymentService
{
    protected $paymentRepository;

    public function __construct(StudentPaymentRepository $paymentRepository)
    {
        $this->paymentRepository = $paymentRepository;
    }

    public function processPayment(array $data)
    {
        // 1. Validation de base (des validations plus complexes peuvent être ajoutées)
        if (empty($data['studentIds']) || !is_array($data['studentIds'])) {
            throw new \InvalidArgumentException("Aucun apprenant sélectionné pour le paiement.");
        }
        if (empty($data['trainingId'])) {
            throw new \InvalidArgumentException("ID de formation manquant.");
        }
        if (empty($data['amount']) || !is_numeric($data['amount']) || $data['amount'] <= 0) {
            throw new \InvalidArgumentException("Montant de paiement invalide.");
        }

        $trainingId = (int) $data['trainingId'];
        $amount = (float) $data['amount'];
        $studentIds = array_map('intval', $data['studentIds']);

        // 2. Appel au Repository pour l'enregistrement
        $success = $this->paymentRepository->recordBulkPayment($trainingId, $amount, $studentIds);
        
        if (!$success) {
            throw new \Exception("Échec de l'enregistrement des paiements dans la base de données.");
        }

        return true;
    }
}