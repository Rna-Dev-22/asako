<?php

namespace App\Http\Controllers;

use App\Services\StudentService;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    protected StudentService $studentService;

    public function __construct(StudentService $studentService)
    {
        $this->studentService = $studentService;
    }

    public function index(Request $request, $projectId)
    {
        $perPage = $request->get('per_page', \App\Repositories\StudentRepository::DEFAULT_PER_PAGE);

        $filters = [
            'project_id' => $projectId,
            'nom_prenom' => $request->get('nom_prenom'),
            'facebook'   => $request->get('facebook'),
            'email'      => $request->get('email'),
        ];

        $students = $this->studentService->getStudentsPaginated($perPage, $filters);

        return response()->json([
            'data'       => $students->items(),
            'total'      => $students->total(),
            'page'       => $students->currentPage(),
            'perPage'    => $students->perPage(),
            'totalPages' => $students->lastPage(),
        ]);
    }

    public function show($projectId, $id)
    {
        $student = $this->studentService->getStudentById($id);
        if (!$student || $student->project_id != $projectId) {
            return response()->json(['message' => 'Étudiant introuvable dans ce projet'], 404);
        }
        return response()->json($student);
    }

    public function store(Request $request, $projectId)
    {
        $request->merge([
            'phone'         => $request->phone ?: null,
            'email'         => $request->email ?: null,
            'remark'        => $request->remark ?: null,
            'facebook_name' => $request->facebook_name ?: null,
            'facebook_link' => $request->facebook_link ?: null,
        ]);

        $validated = $request->validate([
            'last_name'     => 'required|string|max:255',
            'first_name'    => 'required|string|max:255',
            'phone'         => 'nullable|string|max:50',
            'email'         => 'nullable|email|max:255',
            'birth_date'    => 'required|date',
            'remark'        => 'nullable|string',
            'facebook_name' => 'nullable|string|max:255',
            'facebook_link' => 'nullable|string|max:255',
        ]);

        $validated['project_id'] = $projectId;

        $student = $this->studentService->createStudent($validated);
        return response()->json($student, 201);
    }

    public function update(Request $request, $projectId, $id)
    {
        $student = $this->studentService->getStudentById($id);
        if (!$student || $student->project_id != $projectId) {
            return response()->json(['message' => 'Étudiant introuvable dans ce projet'], 404);
        }

        $request->merge([
            'phone'         => $request->phone ?: null,
            'email'         => $request->email ?: null,
            'remark'        => $request->remark ?: null,
            'facebook_name' => $request->facebook_name ?: null,
            'facebook_link' => $request->facebook_link ?: null,
        ]);

        $validated = $request->validate([
            'last_name'     => 'sometimes|required|string|max:255',
            'first_name'    => 'sometimes|required|string|max:255',
            'phone'         => 'nullable|string|max:50',
            'email'         => 'nullable|email|max:255',
            'birth_date'    => 'sometimes|required|date',
            'remark'        => 'nullable|string',
            'facebook_name' => 'nullable|string|max:255',
            'facebook_link' => 'nullable|string|max:255',
        ]);

        $student = $this->studentService->updateStudent($id, $validated);
        return response()->json($student);
    }

    public function destroy($projectId, $id)
    {
        $student = $this->studentService->getStudentById($id);
        if (!$student || $student->project_id != $projectId) {
            return response()->json(['message' => 'Étudiant introuvable dans ce projet'], 404);
        }

        $deleted = $this->studentService->deleteStudent($id);
        if ($deleted) {
            return response()->json(['message' => 'Étudiant supprimé avec succès']);
        }
        return response()->json(['message' => 'Erreur lors de la suppression'], 500);
    }
}
