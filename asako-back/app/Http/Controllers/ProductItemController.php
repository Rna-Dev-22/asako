<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProductItem;

class ProductItemController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        return ProductItem::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'designation' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix_achat' => 'required|numeric',
            'prix_vente' => 'required|numeric',
            'tva' => 'numeric|min:0',
            'type_produit' => 'required|integer|exists:products,id',
            'nombre' => 'integer|min:0',
        ]);

        $productItem = ProductItem::create($validated);

        return response()->json($productItem, 201);
    }


    public function show($id)
    {
        return ProductItem::findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $product = ProductItem::findOrFail($id);

        $validated = $request->validate([
            'designation' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix_achat' => 'required|numeric',
            'prix_vente' => 'required|numeric',
            'tva' => 'numeric|min:0',
            'type_produit' => 'nullable|integer',
            'nombre' => 'integer|min:0',
        ]);

        $product->update($validated);

        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        $productItem = ProductItem::findOrFail($id);
        $productItem->update(['delete_at' => now()]);

        return response()->json(['message' => 'Product item supprimé (soft delete)']);
    }

    public function getActiveItems()
    {
        return ProductItem::whereNull('delete_at')->get();
    }

    public function getItemsByProject($projectId)
    {
        return ProductItem::whereHas('product', function($query) use ($projectId) {
            $query->where('project_id', $projectId)->whereNull('delete_at');
        })->whereNull('delete_at')->get();
    }

    public function searchByProject(Request $request, $projectId)
    {
        $q = $request->input('q');

        return ProductItem::whereHas('product', function($query) use ($projectId) {
            $query->where('project_id', $projectId)
                ->whereNull('delete_at');
        })
        ->where(function($query) use ($q) {
            $query->where('designation', 'LIKE', "%$q%")
                ->orWhere('description', 'LIKE', "%$q%");
        })
        ->whereNull('delete_at')
        ->get();
    }

}