<?php

namespace App\Http\Controllers;

use App\Services\ProductService;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    protected $productService;
    //
    public function __construct(ProductService $productService)
    {
        $this->middleware('auth:api', []);
        $this->productService = $productService;
    }


    public function getAllProducts() {
        try {
            $data = $this->productService->getAllProducts();
            return response()->json($data, 200);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function test(Request $request) {
        $data = $request->input('products');

        return response()->json($this->productService->updateProductData($data));
    }
}
