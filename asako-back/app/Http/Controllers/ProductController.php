<?php

namespace App\Http\Controllers;

use App\Services\ProductService;
use Illuminate\Http\JsonResponse;

class ProductController extends ConnectedController
{
    protected $productService;

    public function __construct(ProductService $productService)
    {
        $this->productService = $productService;
    }

    /**
     * getProductByProject Récupère tous les produits dans un projet
     *
     * @param  mixed  $projectId
     */
    public function getProductByProject($projectId): JsonResponse
    {
        try {
            $data = $this->productService->getProductByProjectId($projectId);

            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
}
