<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\SalaireFixeService;

class SalaireFixeController extends Controller
{
    public function __construct(private SalaireFixeService $salaireFixeService) {}

    public function show(int $projectId, int $userId)
    {
        $salaire = $this->salaireFixeService->getForUser($projectId, $userId);
        return response()->json(['salaire' => $salaire]);
    }

    public function update(Request $request, int $projectId, int $userId)
    {
        $data = $request->validate([
            'salaire' => ['required', 'numeric', 'min:0', 'regex:/^\d+(\.\d{1,2})?$/'],
        ]);

        $this->salaireFixeService->updateForUser($projectId, $userId, (float)$data['salaire']);

        return response()->json(['message' => 'Salaire fixe mis à jour.']);
    }
}
