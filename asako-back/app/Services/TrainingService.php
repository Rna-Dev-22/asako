<?php

namespace App\Services;

use App\Repositories\TrainingRepository;
use Illuminate\Http\JsonResponse;
use App\Models\Training;
use Illuminate\Http\Request;

class TrainingService
{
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
            \Log::error('Erreur createTrainingType: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur serveur : ' . $e->getMessage()], 500);
        }
    }

    public function updateTrainingType(int $id, array $data): JsonResponse
    {
        try {
            $type = $this->trainingRepository->updateTrainingType($id, $data);
            return response()->json(['data' => $type, 'message' => 'Type modifié avec succès']);
        } catch (\Exception $e) {
            \Log::error('Erreur updateTrainingType: ' . $e->getMessage());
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
            \Log::error('Erreur deleteTrainingType: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur serveur : ' . $e->getMessage()], 500);
        }
    }

    public function getAllTrainings()
    {
        $perPage = request('per_page', 10);
        $trainings = $this->trainingRepository->getPaginated($perPage);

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
        $training = $this->trainingRepository->create($data);
        return response()->json(['data' => $training, 'message' => 'Training created successfully'], 201);
    }

    public function getTrainingById($id): JsonResponse
    {
        try {
            $training = $this->trainingRepository->find((int)$id);
            return response()->json(['data' => $training], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function updateTraining($id, array $data): JsonResponse
    {
        try {
            $training = $this->trainingRepository->update((int)$id, $data);
            return response()->json(['data' => $training, 'message' => 'Training updated successfully'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function deleteTraining($id): JsonResponse
    {
        try {
            $deleted = $this->trainingRepository->delete($id);
            return response()->json(['message' => 'Training deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Training not found'], 404);
        }
    }

    public function getFilteredTrainings()
    {
        $filters = request()->all();
        $perPage = request('per_page', 10);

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

}
