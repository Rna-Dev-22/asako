<?php

namespace App\Services;

use App\Repositories\PromotionRepository;

class PromotionService
{
    protected $repo;

    public function __construct(PromotionRepository $repo)
    {
        $this->repo = $repo;
    }

    public function listByTraining($trainingId)
    {
        return $this->repo->getPromotionsByTraining($trainingId);
    }

    public function create($trainingId, $data)
    {
        return $this->repo->createPromotion($trainingId, $data['nom']);
    }

    public function show($promotionId)
    {
        return $this->repo->getPromotionWithStudents($promotionId);
    }

    public function addStudent($promotionId, $studentId)
    {
        return $this->repo->addStudentToPromotion($promotionId, $studentId);
    }

    public function removeStudent($promotionId, $studentId)
    {
        return $this->repo->removeStudentFromPromotion($promotionId, $studentId);
    }

    public function update($promotionId, $data)
    {
        return $this->repo->updatePromotion($promotionId, $data['nom']);
    }

    public function delete($promotionId)
    {
        return $this->repo->deletePromotion($promotionId);
    }
}
