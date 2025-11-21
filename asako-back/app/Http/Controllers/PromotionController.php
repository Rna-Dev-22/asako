<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Promotion;
use App\Models\Training;
use Illuminate\Support\Facades\DB;

class PromotionController extends Controller
{

    public function indexByTraining($trainingId)
    {
        $training = Training::with('promotions.students')->findOrFail($trainingId);
        return response()->json($training->promotions);
    }

    public function store(Request $request, $trainingId)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
        ]);

        $training = Training::findOrFail($trainingId);

        $promotion = Promotion::create([
            'training_id' => $training->id,
            'nom' => $request->nom,
        ]);

        return response()->json([
            'message' => 'Promotion créée avec succès',
            'promotion' => $promotion
        ], 201);
    }

    public function test(){
        return "Bonjour";
    }

    public function show($promotionId)
    {
        $promotion = Promotion::with('students')->findOrFail($promotionId);
        return response()->json($promotion);
    }


    public function addStudent(Request $request, $promotionId)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id'
        ]);

        $promotion = Promotion::findOrFail($promotionId);
        $promotion->students()->syncWithoutDetaching([$request->student_id]);

        return response()->json([
            'message' => 'Étudiant ajouté',
            'promotion' => $promotion->load('students')
        ]);
    }


    public function removeStudent(Request $request, $promotionId)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id'
        ]);

        $promotion = Promotion::findOrFail($promotionId);
        $promotion->students()->detach($request->student_id);

        return response()->json([
            'message' => 'Étudiant retiré',
            'promotion' => $promotion->load('students')
        ]);
    }
}
