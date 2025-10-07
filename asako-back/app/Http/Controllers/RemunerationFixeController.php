<?php

namespace App\Http\Controllers;

use App\Services\RemunerationFixeService;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;

class RemunerationFixeController extends Controller
{
    protected RemunerationFixeService $service;

    private const DEFAULT_PER_PAGE = 10;
    private const DEFAULT_PAGE = 1;

    public function __construct(RemunerationFixeService $service)
    {
        $this->service = $service;
    }

    public function getByProject(int $projectId)
    {
        $data = $this->service->getAllByProject($projectId);
        return response()->json($data);
    }

    public function updateStatus(int $id, Request $request)
    {
        $request->validate(['status' => 'required|boolean']);
        $row = $this->service->updateStatus($id, $request->boolean('status'));

        return response()->json([
            'message' => 'Statut mis à jour avec succès.',
            'data'    => $row,
        ]);
    }
    public function updateAmounts(int $id, Request $request)
    {
        $validated = $request->validate([
            'prime'    => 'nullable|numeric|min:0',
            'penalite' => 'nullable|numeric|min:0',
        ]);

        $row = $this->service->updateAmounts($id, $validated);

        return response()->json([
            'message' => 'Montants mis à jour avec succès.',
            'data'    => $row,
        ]);
    }

    /** 🔹 Liste paginée simple */
    public function getByProjectPaginated(Request $request, int $projectId)
    {
        $perPage = (int) $request->get('per_page', self::DEFAULT_PER_PAGE);

        $data = $this->service->getAllByProjectPaginated($projectId, $perPage);
        return response()->json($data);
    }

    /** 🔹 Liste paginée filtrée */
    public function getFilteredByProjectPaginated(Request $request, int $projectId)
    {
        $filters = [
            'search' => $request->get('search'),
            'profil' => $request->get('profil'),
            'role'   => $request->get('role'),
            'year'   => $request->get('year'),
            'month'  => $request->get('month'),
        ];

        $perPage = (int) $request->get('per_page', self::DEFAULT_PER_PAGE);
        $page    = (int) $request->get('page', self::DEFAULT_PAGE);

        if ($page) {
            Paginator::currentPageResolver(fn () => $page);
        }

        $data = $this->service->getFilteredByProjectPaginated($projectId, $filters, $perPage);

        return response()->json($data);
    }

    /**  Lier une rémunération à un mouvement de caisse */
    public function updateCashMovementLink(int $id, Request $request)
    {
        $validated = $request->validate([
            'cash_movement_id' => 'nullable|integer|exists:cash_movements,id',
        ]);

        $row = $this->service->linkCashMovement($id, $validated['cash_movement_id'] ?? null);
        return response()->json([
            'message' => 'Lien mouvement de caisse mis à jour.',
            'data'    => $row,
        ]);
    }

    /** 🔹 Création / mise à jour (upsert) */
    public function store(Request $request, int $projectId)
    {
        $validated = $request->validate([
            'user_id'          => 'required|integer|exists:users,id',
            'year'             => 'required|integer|min:2000|max:2100',
            'month'            => 'required|integer|min:1|max:12',
            'salaire'          => 'required|numeric|min:0',
            'prime'            => 'nullable|numeric|min:0',
            'penalite'         => 'nullable|numeric|min:0',
            'status'           => 'nullable|boolean',
            'cash_movement_id' => 'nullable|integer|exists:cash_movements,id',
        ]);

        $validated['project_id'] = $projectId;

        $row = $this->service->storeOrUpdate($validated);

        return response()->json([
            'message' => 'Rémunération fixe enregistrée',
            'data'    => $row
        ], 201);
    }
}
