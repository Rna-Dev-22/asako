<?php

namespace App\Http\Controllers;

use App\Services\ProductService;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    protected $productService;
    public function __construct(ProductService $productService)
    {
        $this->middleware('auth:api', []);
        $this->productService = $productService;
    }

    
    /**
     * getAllProducts Récupère tous les produits
     *
     * @return void
     */
    public function getAllProducts() {
        try {
            $data = $this->productService->getAllProducts();
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
    
    /**
     * getProductByProject Récupère tous les produits dans un projet 
     *
     * @param  mixed $projectId
     * @return JsonResponse
     */
    public function getProductByProject($projectId) : JsonResponse {
        try {
            $data = $this->productService->getProductByProjectId($projectId);
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
}
