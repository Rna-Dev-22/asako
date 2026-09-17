<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\PromotionService;

class PromotionController extends Controller
{
    protected $service;

    public function __construct(PromotionService $service)
    {
        $this->service = $service;
    }

    public function indexByTraining(Request $request, $trainingId)
    {
        $sortOrder = $request->query('sort_order', 'desc');

        return response()->json(
            $this->service->listByTraining($trainingId, $sortOrder)
        );
    }

    public function store(Request $request, $trainingId)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'prix' => 'nullable|integer|min:0',
        ]);

        $promotion = $this->service->create($trainingId, $request->all());

        return response()->json([
            'message' => 'Promotion créée avec succès',
            'promotion' => $promotion
        ], 201);
    }

    public function show($promotionId)
    {
        return response()->json(
            $this->service->show($promotionId)
        );
    }

    public function addStudent(Request $request, $promotionId)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id'
        ]);

        $promotion = $this->service->addStudent($promotionId, $request->student_id);

        return response()->json([
            'message' => 'Étudiant ajouté',
            'promotion' => $promotion
        ]);
    }

    public function removeStudent(Request $request, $promotionId)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id'
        ]);

        $promotion = $this->service->removeStudent($promotionId, $request->student_id);

        return response()->json([
            'message' => 'Étudiant retiré',
            'promotion' => $promotion
        ]);
    }

    public function update(Request $request, $promotionId)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'prix' => 'nullable|integer|min:0',
        ]);

        $promotion = $this->service->update($promotionId, $request->all());

        return response()->json([
            'message' => 'Promotion modifiée avec succès',
            'promotion' => $promotion
        ]);
    }

    public function destroy($promotionId)
    {
        $promotion = $this->service->delete($promotionId);

        return response()->json([
            'message' => 'Promotion supprimée avec succès (logiquement)',
            'promotion' => $promotion
        ]);
    }
}