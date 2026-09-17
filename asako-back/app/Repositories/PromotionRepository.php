<?php

namespace App\Repositories;

use App\Models\Promotion;
use App\Models\Training;
use App\Models\StudentPayment;

class PromotionRepository
{
    public function getPromotionsByTraining($trainingId, $sortOrder = 'desc')
    {
        $sortOrder = strtolower($sortOrder) === 'asc' ? 'asc' : 'desc';

        return Training::with(['promotions' => function ($query) use ($sortOrder) {
                $query->orderByRaw('rentree IS NULL')
                      ->orderBy('rentree', $sortOrder);
            }, 'promotions.students'])
            ->findOrFail($trainingId)
            ->promotions;
    }

    public function findById(int $promotionId): Promotion
    {
        return Promotion::findOrFail($promotionId);
    }

    public function createPromotion($trainingId, $nom, $rentree = null, $prix = null)
    {
        return Promotion::create([
            'training_id' => $trainingId,
            'nom' => $nom,
            'rentree' => $rentree,
            'prix' => $prix,
        ]);
    }

    public function getPromotionWithStudents($promotionId)
    {
        $promotion = Promotion::with([
            'training',
            'students.trainings',
            'students.promotions.training'
        ])->findOrFail($promotionId);

        $promotionPrice = $promotion->prix ?? 0;

        $promotion->students->transform(function ($student) use ($promotion, $promotionPrice) {
            $student->training_price = $promotionPrice;
            $student->total_paid_amount = StudentPayment::where('student_id', $student->id)
                    ->where('training_id', $promotion->training_id)
                    ->where('promotion_id', $promotion->id)
                    ->sum('amount');
            $lastPayment = StudentPayment::where('student_id', $student->id)
                    ->where('training_id', $promotion->training_id)
                    ->where('promotion_id', $promotion->id)
                    ->latest('payment_date')
                    ->first();
            $student->last_payment_date = $lastPayment ? $lastPayment->payment_date : null;
            return $student;
        });

        return $promotion;
    }

    public function addStudentToPromotion($promotionId, $studentId)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->students()->syncWithoutDetaching([$studentId]);

        return $promotion->load('students');
    }

    public function removeStudentFromPromotion($promotionId, $studentId)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->students()->detach($studentId);

        return $promotion->load('students');
    }

    public function updatePromotion($promotionId, $nom, $rentree = null, $prix = null)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->nom = $nom;
        $promotion->rentree = $rentree;
        $promotion->prix = $prix;
        $promotion->save();
        return $promotion;
    }

    public function deletePromotion($promotionId)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->delete();

        return $promotion;
    }
}
