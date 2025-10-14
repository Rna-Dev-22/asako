<?php

namespace App\Repositories;

use App\Models\ProductItem;

class productItemRepository
{
    public function getAll()
    {
        return ProductItem::all();
    }

    public function create(array $data)
    {
        return ProductItem::create($data);
    }

    public function findById($id)
    {
        return ProductItem::findOrFail($id);
    }

    public function update($id, array $data)
    {
        $item = ProductItem::findOrFail($id);
        $item->update($data);
        return $item;
    }

    public function softDelete($id)
    {
        $item = ProductItem::findOrFail($id);
        $item->update(['delete_at' => now()]);
        return $item;
    }

    public function getActive()
    {
        return ProductItem::whereNull('delete_at')->get();
    }

    public function getByProject($projectId)
    {
        return ProductItem::whereHas('product', function($query) use ($projectId) {
            $query->where('project_id', $projectId)
                    ->whereNull('delete_at');
        })->whereNull('delete_at')->get();
    }

    public function searchByProject($projectId, $q)
    {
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

    public function getValidItemsByProjectAndProducts($projectId, array $productIds)
    {
        return ProductItem::whereHas('product', function($query) use ($projectId, $productIds) {
                $query->where('project_id', $projectId)
                    ->whereIn('id', $productIds)
                    ->whereNull('delete_at');
            })
            ->whereNull('delete_at')
            ->distinct()
            ->get();
    }

    public function filterValidItemsByProject($projectId, $texte = null, $prixMin = null, $prixMax = null, array $typeProduits = [])
    {
        $query = ProductItem::query()
            ->whereNull('delete_at')
            ->whereHas('product', function ($q) use ($projectId) {
                $q->where('project_id', $projectId)
                ->whereNull('delete_at');
            });

        if (!empty($texte)) {
            $query->where(function ($q) use ($texte) {
                $q->where('designation', 'LIKE', "%{$texte}%")
                ->orWhere('description', 'LIKE', "%{$texte}%");
            });
        }

        if (!is_null($prixMin) && !is_null($prixMax)) {
            $query->whereBetween('prix_vente', [$prixMin, $prixMax]);
        } elseif (!is_null($prixMin)) {
            $query->where('prix_vente', '>=', $prixMin);
        } elseif (!is_null($prixMax)) {
            $query->where('prix_vente', '<=', $prixMax);
        }

        if (!empty($typeProduits)) {
            $query->whereIn('type_produit', $typeProduits);
        }

        return $query->get();
    }
}
