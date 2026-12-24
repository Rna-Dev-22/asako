<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProjectUserRole;
use App\Repositories\ProductCustomRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductCustomController extends Controller
{
    protected $repository;

    public function __construct(productCustomRepository $repository)
    {
        $this->repository = $repository;
    }

    public function index()
    {
        return response()->json($this->repository->getAll(), 200);
    }

    public function show($id)
    {
        return response()->json($this->repository->findById($id), 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'project_id' => 'required|integer|exists:projects,id',
        ]);

        if (! $this->isMemberOf((int) $validated['project_id'])) {
            return $this->forbidden();
        }

        $result = $this->repository->create($validated);

        return response()->json($result, 201);
    }

    public function getProductsByProject($projectId)
    {
        return response()->json($this->repository->getByProjectId($projectId), 200);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
        ]);

        if (! $this->isMemberOf(Product::findOrFail($id)->project_id)) {
            return $this->forbidden();
        }

        $product = $this->repository->update($id, $validated);

        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        if (! $this->isMemberOf(Product::findOrFail($id)->project_id)) {
            return $this->forbidden();
        }

        $this->repository->softDelete($id);

        return response()->json(['message' => 'Produit supprimé (soft delete)'], 200);
    }

    public function searchByProject(Request $request, $projectId)
    {
        $query = $request->query('q', '');

        $products = $this->repository->searchByProject($projectId, $query);

        return response()->json($products, 200);
    }

    private function isMemberOf(int $projectId): bool
    {
        return ProjectUserRole::isMember((int) auth('api')->id(), $projectId);
    }

    private function forbidden(): JsonResponse
    {
        return response()->json(['message' => 'Accès refusé à ce projet.'], 403);
    }
}
