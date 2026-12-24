<?php

namespace App\Repositories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;

class ProductRepository
{
    protected $model;

    public function __construct(Product $model)
    {
        $this->model = $model;
    }

    /**
     * findByProjectId Récherche tous les produits dans un projet
     *
     * @param  mixed  $projectId
     */
    public function findByProjectId(int $projectId): Collection
    {
        return $this->model
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->orderBy('name', 'asc')
            ->get();
    }

    /**
     * Enregistre un nouveau produit
     *
     * @param  array  $data  les informations du nouveau produit
     * @return Product le nouveau produit
     */
    public function create(array $data): Product
    {
        return $this->model->create($data);
    }

    /**
     * Récupère le produit par rapport à son nom
     *
     * @param  string  $name  le nom du produit
     * @return Product le produit demandé
     */
    public function findByName(string $name): ?Product
    {
        return $this->model->where(['name' => $name])->first();
    }

    /**
     * Récupère le produit par rapport à son nom si il existe sinon il crée un nouveau produit
     *
     * @param  array  $product  ['name' => ..., 'project_id' => ...]
     */
    public function findOrCreate(array $product): Product
    {
        $product = Product::firstOrCreate(
            ['name' => $product['name'], 'project_id' => $product['project_id']],
            ['name' => $product['name'], 'project_id' => $product['project_id']],
        );

        return $product;
    }
}
