<?php

namespace App\Repositories;

use App\Models\Promotion;
use App\Models\Training;
use App\Models\StudentPayment;

class PromotionRepository
{
    public function getPromotionsByTraining($trainingId)
    {
        return Training::with('promotions.students')->findOrFail($trainingId)->promotions;
    }

    public function createPromotion($trainingId, $nom, $rentree = null)
    {
        return Promotion::create([
            'training_id' => $trainingId,
            'nom' => $nom,
            'rentree' => $rentree,
        ]);
    }

    public function getPromotionWithStudents($promotionId)
    {
        $promotion = Promotion::with([
            'students.trainings',
            'students.promotions.training'
        ])->findOrFail($promotionId);
        
        $training = Training::find($promotion->training_id);
        $trainingPrice = $training ? $training->prix : 0;

        $promotion->students->transform(function ($student) use ($promotion, $trainingPrice) {
            $student->training_price = $trainingPrice;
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

    public function updatePromotion($promotionId, $nom, $rentree = null)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->nom = $nom;
        $promotion->rentree = $rentree;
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
