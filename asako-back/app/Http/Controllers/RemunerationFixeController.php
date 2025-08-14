<?php

namespace App\Http\Controllers;

use App\Services\RemunerationFixeService;
use Illuminate\Http\Request;

class RemunerationFixeController extends Controller
{
    protected $service;
    private const DEFAULT_PER_PAGE = 10;
    private const DEFAULT_PAGE = 1;


    public function __construct(RemunerationFixeService $service)
    {
        $this->service = $service;
    }

    public function getByProject($projectId)
    {
        $data = $this->service->getAllByProject($projectId);
        return response()->json($data);
    }

    public function updateStatus($id, Request $request)
    {
        $request->validate([
            'status' => 'required|boolean',
        ]);

        $this->service->updateStatus($id, $request->status);

        return response()->json(['message' => 'Statut mis à jour avec succès.']);
    }

    public function updateAmounts($id, Request $request)
    {
        $validated = $request->validate([
            'prime' => 'nullable|numeric|min:0',
            'penalite' => 'nullable|numeric|min:0',
        ]);

        $remuneration = $this->service->updateAmounts($id, $validated);
        return response()->json($remuneration);
    }

    public function getByProjectPaginated(Request $request, $projectId)
    {
        $perPage = $request->get('per_page', self::DEFAULT_PER_PAGE);
        $data = $this->service->getAllByProjectPaginated($projectId, $perPage);
        return response()->json($data);
    }

    public function getFilteredByProjectPaginated(Request $request, $projectId)
    {
        $filters = [
            'search' => $request->get('search'),
            'profil' => $request->get('profil'),
            'role'   => $request->get('role'),
            'year'   => $request->get('year'),
            'month'  => $request->get('month'),
        ];

        $perPage = $request->get('per_page', self::DEFAULT_PER_PAGE);
        $page = $request->get('page',self::DEFAULT_PAGE );

        if ($page) {
            \Illuminate\Pagination\Paginator::currentPageResolver(function () use ($page) {
                return $page;
            });
        }

        return response()->json(
            $this->service->getFilteredByProjectPaginated($projectId, $filters, $perPage)
        );
    }

    public function updateCashMovementLink($id, Request $request)
    {
        $validated = $request->validate([
            'cash_movement_id' => 'nullable|integer|exists:cash_movements,id',
        ]);

        $remuneration = $this->service->linkCashMovement($id, $validated['cash_movement_id'] ?? null);
        return response()->json($remuneration);
    }



}
