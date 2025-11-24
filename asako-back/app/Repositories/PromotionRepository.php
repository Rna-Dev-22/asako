<?php

namespace App\Repositories;

use App\Models\Promotion;
use App\Models\Training;

class PromotionRepository
{
    public function getPromotionsByTraining($trainingId)
    {
        return Training::with('promotions.students')->findOrFail($trainingId)->promotions;
    }

    public function createPromotion($trainingId, $nom)
    {
        return Promotion::create([
            'training_id' => $trainingId,
            'nom' => $nom,
        ]);
    }

    public function getPromotionWithStudents($promotionId)
    {
        return Promotion::with('students')->findOrFail($promotionId);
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

    public function updatePromotion($promotionId, $nom)
    {
        $promotion = Promotion::findOrFail($promotionId);
        $promotion->nom = $nom;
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
