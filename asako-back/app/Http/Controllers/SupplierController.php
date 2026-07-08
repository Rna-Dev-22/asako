<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddSupplierProductRequest;
use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\SupplierRequest;
use App\Http\Requests\UpdateNoticeRequest;
use App\Http\Requests\UpdateSupplierProductRequest;
use App\Services\SupplierService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends ConnectedController
{
    protected $supplierService;
    public function __construct(SupplierService $supplierService)
    {
        $this->supplierService = $supplierService;
    }
    
    /**
     * deleteSupplierProduct Enlève le produit désigné des produits vendus par le fournisseur
     *
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return JsonResponse
     */
    public function deleteSupplierProduct(int $supplierId, int $productId) : JsonResponse {
        try {
            $this->supplierService->deleteSupplierProduct($supplierId, $productId);
            return response()->json();
        } catch (Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
        
    /**
     * updateSupplierProduct Met à jour les informations d'un produit d'un fournisseur
     *
     * @param  mixed $request
     * @return JsonResponse
     */
    public function updateSupplierProduct(UpdateSupplierProductRequest $request, int $supplierId, int $productId) : JsonResponse {
        $data = $request->validated();
        try {
            $this->supplierService->updateSupplierProduct($data, $supplierId, $productId);   
            return response()->json();        
        } catch (Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * updateNotices Met à jour les avis sur un produit
     *
     * @param  mixed $request
     * @return JsonResponse
     */
    public function updateNotices(UpdateNoticeRequest $request, int $supplierId, int $productId) : JsonResponse {
        $data = $request->validated();
        try {
            $this->supplierService->updateNotices($data, $supplierId, $productId);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
    
    /**
     * validateSupplierInformation API pour valider les informations du fournisseur
     *
     * @param  mixed $request
     * @return JsonResponse
     */
    public function validateSupplierInformation(SupplierRequest $request) : JsonResponse {
        return response()->json();
    }
    
    /**
     * addSupplierProduct API pour la création d'un nouveau fournisseur
     *
     * @param  mixed $request
     * @return void
     */
    public function addSupplierProduct(AddSupplierProductRequest $request) {
        try {
            $data = $request->validated();
            $this->supplierService->addSupplierProduct($data);
            return response()->json([], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => "Données Invalide",
                'errors' => $e->validator
            ], 500);
        }
    }

    
    /**
     * updateSupplier API pour mettre à jour un fournisseur
     *
     * @param  mixed $request
     * @param  mixed $id
     * @return JsonResponse
     */
    public function updateSupplier(SupplierRequest $request, int $id) : JsonResponse {
        try {
            $data = $request->validated();
            $this->supplierService->updateSupplier($data, $id);
            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * API pour la création d'un nouveau fournisseur
     * 
     * @param StoreSupplierRequest $request
     * @return JsonResponse
     */
    public function createSupplier(StoreSupplierRequest $request) : JsonResponse {
        try {
            $data = $request->validated();
            $data = $this->supplierService->createSupplier($data);
            return response()->json($data, 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => "Données invalide",
                'errors' => $e->validator
            ], 500);
        }
    }

        
    /**
     * getSupplierByProducts Récupère tous les fournisseurs vendant un produit en particulier
     *
     * @param  mixed $request
     * @return JsonResponse
     */
    public function getSupplierByProducts(Request $request) : JsonResponse {
        $data['products'] = json_decode($request->input('products'), true);
        $data['project_id'] = $request->input('project_id');
        $data['search'] = $request->input('search', '');
        try {
            $suppliers = $this->supplierService->getSupplierByProducts($data);
            return response()->json($suppliers);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
    
    /**
     * getSupplierByID API pour récupérer les informations du fournisseurs par son identifiant
     *
     * @param  int $id
     * @return JsonResponse
     */
    public function getSupplierByID(int $id) : JsonResponse {
        try {
            $supplier = $this->supplierService->getSupplierByID($id);
            return response()->json($supplier);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
    
}
