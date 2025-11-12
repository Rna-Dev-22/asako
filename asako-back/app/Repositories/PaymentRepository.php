<?php

namespace App\Repositories;

use App\Models\StudentPayment;

class PaymentRepository
{
    /**
     * Crée un nouveau paiement dans la base de données.
     *
     * @param array $data Les données du paiement (student_id, training_id, amount, payment_date).
     * @return StudentPayment
     */
    public function create(array $data): StudentPayment
    {
        // La méthode create() prend en charge les attributs $fillable définis dans le modèle.
        return StudentPayment::create($data);
    }
}