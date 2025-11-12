<?php

namespace App\Repositories;

use App\Models\Training;
use App\Models\StudentPayment;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Carbon\Carbon;

class StudentPaymentRepository
{


    /**
     * Enregistre un paiement pour un ou plusieurs apprenants.
     * * @param int $trainingId ID de la formation
     * @param float $amount Montant payé
     * @param array $studentIds Liste des IDs des apprenants concernés
     * @return bool
     */
    public function recordBulkPayment(int $trainingId, float $amount, array $studentIds): bool
    {
        $data = [];
        $paymentDate = Carbon::now();

        foreach ($studentIds as $studentId) {
            $data[] = [
                'student_id' => $studentId,
                'training_id' => $trainingId,
                'amount' => $amount,
                'payment_date' => $paymentDate,
                'created_at' => $paymentDate,
                'updated_at' => $paymentDate,
            ];
        }

        // Utiliser insert() pour une insertion groupée et optimisée
        return StudentPayment::insert($data);
    }

    /**
     * Récupère les étudiants d'une formation donnée, avec agrégation des paiements.
     * Les colonnes 'montant_paye' et 'dernier_paiement' sont ajoutées dynamiquement.
     */
    public function getStudentsWithPaymentSummary(int $trainingId, int $perPage = 10): LengthAwarePaginator
    {
        $training = Training::findOrFail($trainingId);

        // Définition de la requête d'agrégation
        $studentsQuery = $training->students()
            ->select(['students.id', 'students.last_name', 'students.first_name'])
            
            // JOINTURE GAUCHE avec la table des paiements (utilisant l'ID de la formation)
            ->leftJoin('student_payments', function ($join) use ($trainingId) {
                $join->on('students.id', '=', 'student_payments.student_id')
                     ->where('student_payments.training_id', '=', $trainingId);
            })
            
            // Point 6: Calcul du Montant payé total
            ->selectRaw('COALESCE(SUM(student_payments.amount), 0) AS montant_paye')
            
            // Point 3: Calcul de la date du Dernier paiement
            ->selectRaw('MAX(student_payments.payment_date) AS dernier_paiement')
            
            // Groupement nécessaire pour les agrégations
            ->groupBy('students.id', 'students.last_name', 'students.first_name')
            
            ->orderBy('students.last_name'); // Tri par nom

        return $studentsQuery->paginate($perPage);
    }
    
    /**
     * Point 4: Récupère l'historique des paiements pour le modal.
     */
    public function getPaymentHistoryForStudentAndTraining(int $studentId, int $trainingId)
    {
        return StudentPayment::where('student_id', $studentId)
            ->where('training_id', $trainingId)
            ->orderByDesc('payment_date')
            ->get(['amount', 'payment_date', 'created_at']);
    }
}