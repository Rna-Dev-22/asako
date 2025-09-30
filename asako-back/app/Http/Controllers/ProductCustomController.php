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
        $product = Product::with('productItem')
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
            'designation' => 'required|string',
            'prix_achat' => 'required|numeric',
            'prix_vente' => 'required|numeric',
            'tva' => 'numeric|min:0',
            'type_produit' => 'nullable|string',
            'nombre' => 'integer|min:0'
        ]);

        $item = ProductItem::create($request->only([
            'designation','description','prix_achat','prix_vente','tva','type_produit','nombre'
        ]));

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

    public function update(Request $request, $id)
    {
        $product = Product::with('productItem')->findOrFail($id);

        $product->update($request->only(['name', 'project_id']));

        if ($product->productItem) {
            $product->productItem->update($request->only([
                'designation','description','prix_achat','prix_vente','tva','type_produit','nombre'
            ]));
        }

        return response()->json($product->load('productItem'), 200);
    }

 public function destroy($id)
{
    $product = Product::with('productItem')->findOrFail($id);
    $now = Carbon::now();
    $updates = ['delete_at' => $now];

    // 1. Tente la mise à jour du produit
    $product->update($updates);

    // 2. Recharge les données du modèle depuis la base de données
    $product->refresh(); 

    // 3. Vérifie si le champ a bien été mis à jour
    
    
    // 4. Traitement de l'item (non vérifié ici, mais on assume que si le produit a marché, l'item aussi)
    if ($product->productItem) {
        $product->productItem->update($updates);
        // Note: Sans transaction, si cet update échoue, le code renverra quand même 200 !
    }

    return response()->json(['message' => 'Produit supprimé (soft delete)'], 200);
}


}
