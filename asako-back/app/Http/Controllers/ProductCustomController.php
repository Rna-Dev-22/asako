<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\ProductItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ProductCustomController extends Controller
{
    public function index()
    {
        $products = Product::with('productItem')
            ->whereNull('delete_at')
            ->get();

        return response()->json($products, 200);
    }

    public function show($id)
    {
        $product = Product::with('productItems')
            ->where('id', $id)
            ->whereNull('delete_at')
            ->firstOrFail();

        return response()->json($product, 200);
    }


    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'project_id' => 'required|integer|exists:projects,id',
        ]);

        $product = Product::create($validated);

        return response()->json($product, 201);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'project_id' => 'required|integer|exists:projects,id',
        ]);

        $product = Product::findOrFail($id);
        $product->update($validated);

        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        $product = Product::with('productItems')->findOrFail($id);
        $now = now();

        $product->update(['delete_at' => $now]);
        $product->productItems()->update(['delete_at' => $now]);

        return response()->json(['message' => 'Produit supprimé (soft delete)'], 200);
    }

    public function search(Request $request)
    {
        $q = $request->input('q');
        $products = Product::where('name', 'LIKE', "%$q%")
            ->whereNull('delete_at')
            ->get();

        return response()->json($products, 200);
    }

    public function searchByProject(Request $request, $projectId)
    {
        $q = $request->input('q');
        $products = Product::where('name', 'LIKE', "%$q%")
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->get();

        return response()->json($products, 200);
    }

    public function getProductsByProject($projectId)
    {
        $products = Product::with('productItems')
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->get();

        return response()->json($products, 200);
    }

}
