<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\ProductItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ProductCustomController extends Controller
{
    /**
     * Lister tous les produits actifs (delete_at null)
     */
    public function index()
    {
        $products = Product::with('productItem')
            ->whereNull('delete_at')
            ->get();

        return response()->json($products, 200);
    }

    /**
     * Voir un produit spécifique
     */
    public function show($id)
    {
        $product = Product::with('productItem')
            ->where('id', $id)
            ->whereNull('delete_at')
            ->firstOrFail();

        return response()->json($product, 200);
    }

    /**
     * Créer un produit + productitem
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'project_id' => 'required|integer|exists:projects,id',
            'designation' => 'required|string',
            'prix_achat' => 'required|numeric',
            'prix_vente' => 'required|numeric',
            'tva' => 'numeric|min:0',
            'type_produit' => 'nullable|string',
            'nombre' => 'integer|min:0'
        ]);

        // Créer l’item
        $item = ProductItem::create($request->only([
            'designation','description','prix_achat','prix_vente','tva','type_produit','nombre'
        ]));

        // Créer le produit lié
        $product = Product::create([
            'name' => $request->name,
            'project_id' => $request->project_id,
            'product_id' => $item->id
        ]);

        return response()->json([
            'product' => $product,
            'item' => $item
        ], 201);
    }

    public function getProductsByProject($projectId)
    {
        $products = Product::with('productItem')
            ->where('project_id', $projectId)
            ->whereNull('delete_at')          
            ->get();

        return response()->json($products, 200);
    }

    /**
     * Modifier produit + productitem
     */
    public function update(Request $request, $id)
    {
        $product = Product::with('productItem')->findOrFail($id);

        // product_id non modifiable
        $product->update($request->only(['name', 'project_id']));

        if ($product->productItem) {
            $product->productItem->update($request->only([
                'designation','description','prix_achat','prix_vente','tva','type_produit','nombre'
            ]));
        }

        return response()->json($product->load('productItem'), 200);
    }

    /**
     * Soft delete produit + item
     */
    public function destroy($id)
    {
        $product = Product::with('productItem')->findOrFail($id);
        $now = Carbon::now();
        $updates = ['delete_at' => $now];
        
        $product->update($updates);

        $product->refresh(); 

        if ($product->productItem) {
            $product->productItem->update($updates);
        }

        return response()->json(['message' => 'Produit supprimé (soft delete)'], 200);
    }


}
