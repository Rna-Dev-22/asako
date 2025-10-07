<?php

namespace App\Services;

use App\Repositories\TrainingRepository;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class TrainingService
{
    private const DEFAULT_PER_PAGE = 10;

    protected $trainingRepository;

    public function __construct(TrainingRepository $trainingRepository)
    {
        $this->trainingRepository = $trainingRepository;
    }

    public function getTrainingTypes(): JsonResponse
    {
        $types = $this->trainingRepository->getTrainingTypes();
        return response()->json(['data' => $types]);
    }

    public function createTrainingType(array $data): JsonResponse
    {
        try {
            $type = $this->trainingRepository->createTrainingType($data);
            return response()->json(['data' => $type, 'message' => 'Type créé avec succès'], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erreur serveur : ' . $e->getMessage()], 500);
        }
    }

    public function updateTrainingType(int $id, array $data): JsonResponse
    {
        try {
            $type = $this->trainingRepository->updateTrainingType($id, $data);
            return response()->json(['data' => $type, 'message' => 'Type modifié avec succès']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erreur serveur : ' . $e->getMessage()], 500);
        }
    }

    public function deleteTrainingType(int $id): JsonResponse
    {
        try {
            $this->trainingRepository->deleteTrainingType($id);
            return response()->json(['message' => 'Type supprimé avec succès']);
        } catch (\RuntimeException $e) {
            return response()->json(['error' => $e->getMessage()], 409);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erreur serveur : ' . $e->getMessage()], 500);
        }
    }

    public function getAllTrainings(): JsonResponse
    {
        $perPage   = (int) request('per_page', self::DEFAULT_PER_PAGE);
        $projectId = request('project_id');
        $trainings = $this->trainingRepository->getPaginated($perPage, $projectId);

        return response()->json([
            'data' => $trainings->items(),
            'pagination' => [
                'total' => $trainings->total(),
                'per_page' => $trainings->perPage(),
                'current_page' => $trainings->currentPage(),
                'last_page' => $trainings->lastPage(),
            ]
        ]);
    }

    public function createTraining(array $data): JsonResponse
    {
        if (empty($data['project_id'])) {
            return response()->json(
                ['error' => 'project_id est requis'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $training = $this->trainingRepository->create($data);
        return response()->json(['data' => $training, 'message' => 'Training created successfully'], 201);
    }

    public function getTrainingById($id): JsonResponse
    {
        try {
            $projectId = request('project_id');
            $training = $this->trainingRepository->find((int) $id, $projectId);
            return response()->json(['data' => $training], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function updateTraining($id, array $data): JsonResponse
    {
        try {
            $projectId = request('project_id');
            $training = $this->trainingRepository->update((int) $id, $data, $projectId);
            return response()->json(['data' => $training, 'message' => 'Training updated successfully'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function deleteTraining($id): JsonResponse
    {
        try {
            $projectId = request('project_id');
            $this->trainingRepository->delete((int) $id, $projectId);
            return response()->json(['message' => 'Training deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function getFilteredTrainings(): JsonResponse
    {
        $filters = request()->all();
        $perPage = (int) request('per_page', self::DEFAULT_PER_PAGE);

        if (empty($filters['project_id'])) {
            $filters['project_id'] = request('project_id');
        }

        $trainings = $this->trainingRepository->getFilteredPaginated($filters, $perPage);

        return response()->json([
            'data' => $trainings->items(),
            'pagination' => [
                'total' => $trainings->total(),
                'per_page' => $trainings->perPage(),
                'current_page' => $trainings->currentPage(),
                'last_page' => $trainings->lastPage(),
            ]
        ]);
    }

    public function getTrainingWithStudents(int $trainingId, int $perPage = 10): JsonResponse
    {
        $result = $this->trainingRepository->findWithStudentsPaginated($trainingId, $perPage);
        return response()->json([
            'training' => $result['training'],
            'students' => $result['students'],
        ]);
    }

    public function attachManyStudentsWithRestore(int $trainingId, array $studentIds): JsonResponse
    {
        $this->trainingRepository->attachManyStudentsWithRestore($trainingId, $studentIds);
        return response()->json(['ok' => true]);
    }

    public function softSyncStudents(int $trainingId, array $studentIds): JsonResponse
    {
        $this->trainingRepository->softSyncStudents($trainingId, $studentIds);
        return response()->json(['ok' => true]);
    }

    public function getTrainerTrainingsByUser(int $projectId, int $userId): \Illuminate\Http\JsonResponse
    {
        $list = $this->trainingRepository->getTrainerTrainingsForUserInProject($projectId, $userId);
        return response()->json(['data' => $list]);
    }

    public function getTrainingWithTrainers(int $trainingId, int $perPage = self::DEFAULT_PER_PAGE): JsonResponse
    {
        $perPage = (int) request('per_page', $perPage);
        $result = $this->trainingRepository->findWithTrainersPaginated($trainingId, $perPage);

        return response()->json([
            'training' => $result['training'],
            'trainers' => $result['trainers'],
        ]);
    }

    public function attachManyTrainersWithRestore(int $trainingId, array $userIds): JsonResponse
    {
        $this->trainingRepository->attachManyTrainersWithRestore($trainingId, $userIds);
        return response()->json(['ok' => true]);
    }

    public function softSyncTrainers(int $trainingId, array $userIds): JsonResponse
    {
        $this->trainingRepository->softSyncTrainers($trainingId, $userIds);
        return response()->json(['ok' => true]);
    }
    public function softSyncTrainingsForTrainer(int $projectId, int $userId, array $trainingIds): JsonResponse
    {
        $this->trainingRepository->softSyncTrainingsForTrainer($projectId, $userId, $trainingIds);
        return response()->json(['ok' => true]);
    }

}
