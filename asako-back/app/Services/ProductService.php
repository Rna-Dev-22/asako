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
     * getProductByProjectId Récupère les produits dans un projet
     *
     * @param  mixed  $projectId
     */
    public function getProductByProjectId(int $projectId): Collection
    {
        return $this->productRepository->findByProjectId($projectId);
    }

    /**
     * Récupère le produit par rapport à son nom
     *
     * @param  string  $name  le nom du produit
     * @return Product le produit
     */
    public function getProductByName(string $name): ?Product
    {
        return $this->productRepository->findByName($name);
    }

    /**
     * Ajoute l'identifiant des produit pour chaque produit s'il existe sinon crée un nouveau produit.
     *
     * @param  array  $products  un Array de produit.
     * @return array Le même Array mais avec l'identifiant pour chaque produit
     */
    public function updateProductData(array $products, int $projectId): array
    {
        $ids = $this->productRepository->findOrCreateManyByName(array_map(fn ($product) => $product['name'], $products), $projectId);
        foreach ($products as $key => &$product) {
            $product['project_id'] = $projectId;
            $product['product_id'] = $ids[$key];
        }

        return $products;
    }

    /**
     * updateOneProductData Ajoute l'identifiant d'un produit s'il existe sinon crée un nouveau produit.
     *
     * @param  mixed  $product
     */
    public function updateOneProductData(array $product): array
    {
        $product['product_id'] = $this->productRepository->findOrCreate($product)->id;

        return $product;
    }
}
