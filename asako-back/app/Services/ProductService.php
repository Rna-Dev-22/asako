<?php

namespace App\Services;

use App\Models\Product;
use App\Repositories\ProductRepository;
use Illuminate\Database\Eloquent\Collection;

class ProductService
{
    protected $productRepository;
    public function __construct(ProductRepository $productRepository)
    {
        $this->productRepository = $productRepository;
    }

    /**
     * Récupère tous les produits
     *
     * @return Collection 
     */
    public function getAllProducts() : Collection {
        return $this->productRepository->findAll();
    }

    /**
     * Récupère le produit par rapport à son nom
     * 
     * @param string $name le nom du produit 
     * @return Product le produit
     */
    public function getProductByName(string $name) : ?Product {
        return $this->productRepository->findByName($name);
    }

    /**
     * Ajoute l'identifiant des produit pour chaque produit s'il existe sinon crée un nouveau produit.
     * 
     * @param array $products un Array de produit.
     * @return array Le même Array mais avec l'identifiant pour chaque produit
     */
    function updateProductData(array $products) : array {
        foreach ($products as &$product) {
            $product['product_id'] = $this->productRepository->findOrCreateByName($product['name'])->id;
        }
        return $products;
    }
    
    /**
     * updateOneProductData Ajoute l'identifiant d'un produit s'il existe sinon crée un nouveau produit.
     *
     * @param  mixed $product
     * @return array
     */
    function updateOneProductData(array $product) : array {
        $product['product_id'] = $this->productRepository->findOrCreateByName($product['name'])->id;
        return $product;
    }


}
