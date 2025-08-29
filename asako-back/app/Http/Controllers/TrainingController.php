<?php

namespace App\Http\Controllers;

use App\Services\TrainingService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TrainingController extends Controller
{
    protected TrainingService $trainingService;

    public function __construct(TrainingService $trainingService)
    {
        $this->trainingService = $trainingService;
    }

    public function getTrainingTypes(): JsonResponse
    {
        return $this->trainingService->getTrainingTypes();
    }

    public function index(): JsonResponse
    {
        return $this->trainingService->getAllTrainings();
    }

    public function store(Request $request): JsonResponse
    {
        if (!$request->has('project_id')) {
            if ($request->query('project_id')) {
                $request->merge(['project_id' => $request->query('project_id')]);
            } elseif ($request->header('X-Project-Id')) {
                $request->merge(['project_id' => $request->header('X-Project-Id')]);
            }
        }

        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'nom' => 'required|string',
            'description' => 'required|string',
            'duree_seance' => 'required|string',
            'duree_formation' => 'required|string',
            'rentre' => 'required|date',
            'prix' => 'required|integer',
            'avantages' => 'nullable|string',
            'training_type_id' => 'required|exists:training_types,id',
        ]);

        return $this->trainingService->createTraining($validated);
    }

    public function show(int $id): JsonResponse
    {
        return $this->trainingService->getTrainingById($id);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        if (!$request->has('project_id')) {
            if ($request->query('project_id')) {
                $request->merge(['project_id' => $request->query('project_id')]);
            } elseif ($request->header('X-Project-Id')) {
                $request->merge(['project_id' => $request->header('X-Project-Id')]);
            }
        }

        $validated = $request->validate([
            'project_id' => 'sometimes|required|exists:projects,id',
            'nom' => 'sometimes|required|string',
            'description' => 'sometimes|required|string',
            'duree_seance' => 'sometimes|required|string',
            'duree_formation' => 'sometimes|required|string',
            'rentre' => 'sometimes|required|date',
            'prix' => 'sometimes|required|integer',
            'avantages' => 'nullable|string',
            'training_type_id' => 'sometimes|required|exists:training_types,id',
        ]);

        return $this->trainingService->updateTraining($id, $validated);
    }

    public function destroy(int $id): JsonResponse
    {
        return $this->trainingService->deleteTraining($id);
    }

    public function getFilteredTrainings(): JsonResponse
    {
        return $this->trainingService->getFilteredTrainings();
    }

    public function storeTrainingType(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nom_type' => 'required|string|max:255',
        ]);
        return $this->trainingService->createTrainingType($validated);
    }

    public function updateTrainingType(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'nom_type' => 'sometimes|required|string',
        ]);
        return $this->trainingService->updateTrainingType($id, $validated);
    }

    public function deleteTrainingType(int $id): JsonResponse
    {
        return $this->trainingService->deleteTrainingType($id);
    }

    public function showWithStudents(Request $request, int $id): JsonResponse
    {
        $perPage = (int) $request->get('per_page', 10);
        $perPage = max(1, min($perPage, 100));
        return $this->trainingService->getTrainingWithStudents($id, $perPage);
    }

    public function bulkAttachStudents(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'student_ids'   => 'required|array|min:1',
            'student_ids.*' => 'integer|exists:students,id',
        ]);

        try {
            return $this->trainingService->attachManyStudentsWithRestore($id, $data['student_ids']);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'error' => 'Impossible d’attacher les apprenants à la formation.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
