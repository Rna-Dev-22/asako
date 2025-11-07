<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\ProductItemRepository;

class ProductItemController extends Controller
{
    protected $repo;

    public function __construct(productItemRepository $repo)
    {
        $this->repo = $repo;
    }

    public function index()
    {
        return $this->repo->getAll();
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

        return response()->json($this->repo->create($validated), 201);
    }

    public function show($id)
    {
        return $this->repo->findById($id);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'designation' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'prix_achat' => 'nullable|numeric',
            'prix_vente' => 'nullable|numeric',
            'tva' => 'nullable|numeric|min:0',
            'type_produit' => 'nullable|integer',
            'nombre' => 'nullable|integer|min:0',
        ]);

        return response()->json($this->repo->update($id, $validated), 200);
    }

    public function destroy($id)
    {
        $this->repo->softDelete($id);
        return response()->json(['message' => 'Product item supprimé (soft delete)']);
    }

    public function getActiveItems()
    {
        return $this->repo->getActive();
    }

    public function getItemsByProject($projectId)
    {
        return $this->repo->getByProject($projectId);
    }

    public function searchByProject(Request $request, $projectId)
    {
        $q = $request->input('q');
        return $this->repo->searchByProject($projectId, $q);
    }

    public function getValidItemsByProjectAndProducts(Request $request, $projectId)
    {
        $ids = $request->query('ids'); 

        if (!$ids) {
            return response()->json(['error' => 'Aucun ID de produit fourni.'], 400);
        }
        $productIds = array_map('intval', explode(',', $ids));

        $items = $this->repo->getValidItemsByProjectAndProducts($projectId, $productIds);

        return response()->json($items);
    }

    public function filterValidItems(Request $request, $projectId)
    {
        $texte = $request->input('texte'); 
        $prixMin = $request->input('prix_min');
        $prixMax = $request->input('prix_max');
        $typeProduits = $request->input('type_produits'); 

        if (is_string($typeProduits)) {
            $typeProduits = array_map('intval', explode(',', $typeProduits));
        } elseif (!is_array($typeProduits)) {
            $typeProduits = [];
        }

        $items = $this->repo->filterValidItemsByProject($projectId, $texte, $prixMin, $prixMax, $typeProduits);

        return response()->json($items);
    }


}
