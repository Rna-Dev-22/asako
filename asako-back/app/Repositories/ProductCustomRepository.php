<?php

namespace App\Repositories;

use App\Models\Product;
use App\Models\ProductItem;
use Carbon\Carbon;

class productCustomRepository
{
    public function getAll()
    {
        return Product::with('productItem')
            ->whereNull('delete_at')
            ->get();
    }

    public function findById($id)
    {
        return Product::with('productItem')
            ->where('id', $id)
            ->whereNull('delete_at')
            ->firstOrFail();
    }

    public function getByProjectId($projectId)
    {
        return Product::with('productItem')
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->orderBy('name', 'asc')
            ->get();
    }

    public function nameExists(int $projectId, string $name, int $excludeId = null): int
    {
        $query = Product::where('project_id', $projectId)
                        ->where('name', $name)
                        ->whereNull('delete_at');
        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->exists() ? 1 : 0;
    }

    public function create(array $data)
    {
        if (($this->nameExists($data['project_id'], $data['name']))==1) {
            return (1);
        }
        return Product::create([
            'name' => $data['name'],
            'project_id' => $data['project_id'],
        ]);
    }

    public function update($id, array $data)
    {
        $product = Product::findOrFail($id);
        if (
            ($this->nameExists($product->project_id, $data['name'], $product->id))==1
        ) {
            return (1);
        }

        $product->update([
            'name' => $data['name'] ?? $product->name,
        ]);

        return $product;
    }

    public function softDelete($id)
    {
        $product = Product::with('productItem')->findOrFail($id);
        $now = Carbon::now();

        $product->update(['delete_at' => $now]);

        if ($product->productItem && $product->productItem->count() > 0) {
            foreach ($product->productItem as $item) {
                $item->update(['delete_at' => $now]);
            }
        }

        return true;
    }

    public function searchByProject($projectId, $query)
    {
        return Product::where('project_id', $projectId)
            ->whereNull('delete_at')
            ->where('name', 'like', '%' . $query . '%')
            ->get();
    }

}
