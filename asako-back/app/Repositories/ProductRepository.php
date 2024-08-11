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
     * Recherche tous les produits
     *
     * @return Collection 
     */
    public function findAll() : Collection
    {
        $products = $this->model->all();
        return $products;
    }

    /**
     * Enregistre un nouveau produit
     * 
     * @param array les informations du nouveau produit
     * @return Product le nouveau produit
     */
    public function create(array $data) : Product {
        return $this->model->create($data);
    }

    /**
     * Récupère le produit par rapport à son nom
     * 
     * @param string $name le nom du produit
     * @return Product le produit demandé
     */
    public function findByName(string $name) : ?Product {
        return $this->model->where(['name' => $name])->first();
    }

    /**
     * Récupère le produit par rapport à son nom si il existe sinon il crée un nouveau produit
     * 
     * @param string 
     * @return Product
     */
    public function findOrCreateByName(string $name) : Product {
        $product = Product::firstOrCreate(
            ['name' => $name], 
            ['name' => $name] 
        );
        return $product;
    }
}
