<?php

namespace App\Services;

use App\Repositories\PromotionRepository;

class PromotionService
{
    protected $promotionRepository;

    public function __construct(PromotionRepository $promotionRepository)
    {
        $this->promotionRepository = $promotionRepository;
    }

    public function listByTraining($trainingId, $sortOrder = 'desc')
    {
        return $this->promotionRepository->getPromotionsByTraining($trainingId, $sortOrder);
    }

    public function create($trainingId, $data)
    {
        return $this->promotionRepository->createPromotion($trainingId, $data['nom'], $data['rentree'] ?? null, $data['prix'] ?? null);
    }

    public function show($promotionId)
    {
        return $this->promotionRepository->getPromotionWithStudents($promotionId);
    }

    public function addStudent($promotionId, $studentId)
    {
        return $this->promotionRepository->addStudentToPromotion($promotionId, $studentId);
    }

    public function removeStudent($promotionId, $studentId)
    {
        return $this->promotionRepository->removeStudentFromPromotion($promotionId, $studentId);
    }

    public function update($promotionId, $data)
    {
        return $this->promotionRepository->updatePromotion($promotionId, $data['nom'], $data['rentree'] ?? null, $data['prix'] ?? null );
    }

    public function delete($promotionId)
    {
        return $this->promotionRepository->deletePromotion($promotionId);
    }
}
