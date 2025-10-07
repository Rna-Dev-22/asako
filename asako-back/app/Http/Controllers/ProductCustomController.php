<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\ProductCustomRepository;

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

        $product = $this->repository->update($id, $validated);
        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        $this->repository->softDelete($id);
        return response()->json(['message' => 'Produit supprimé (soft delete)'], 200);
    }

    public function searchByProject(Request $request, $projectId)
    {
        $query = $request->query('q', ''); 
        
        $products = $this->repository->searchByProject($projectId, $query);

        return response()->json($products, 200);
    }


}
