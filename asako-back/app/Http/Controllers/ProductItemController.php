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
            'type_produit' => 'nullable|string',
            'nombre' => 'integer|min:0',
        ]);

        $product = ProductItem::create($validated);

        return response()->json($product, 201);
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
            'type_produit' => 'nullable|string',
            'nombre' => 'integer|min:0',
        ]);

        $product->update($validated);

        return response()->json($product, 200);
    }

    public function destroy($id)
    {
        $product = ProductItem::findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Produit supprimé avec succès']);
    }
}