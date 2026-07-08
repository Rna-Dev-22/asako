<?php

namespace App\Services;

use App\Models\Supplier;
use App\Models\VSuppliersWithJsonProducts;
use App\Repositories\SupplierRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Pagination\LengthAwarePaginator;

class SupplierService
{
    protected $supplierRepository;
    protected $productService;
    protected $supplierProductService;

    public function __construct(SupplierRepository $supplierRepository, ProductService $productService, SupplierProductService $supplierProductService)
    {
        $this->supplierRepository = $supplierRepository;
        $this->productService = $productService;
        $this->supplierProductService = $supplierProductService;
    }
    
    /**
     * deleteSupplierProduct Enleve un fournisseur du projet
     *
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function deleteSupplierProduct(int $supplierId, int $productId) : void {
        $this->supplierProductService->deleteSupplierProduct($supplierId, $productId);
    }
        
    /**
     * updateSupplierProduct Met à jour les informations d'un produit d'un fournisseur
     *
     * @param  mixed $data
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function updateSupplierProduct(array $data, int $supplierId, int $productId) : void {
        $this->supplierProductService->updateSupplierProduct($data, $supplierId, $productId);
    }

    /**
     * updateNotices Met à jour les avis d'un produit dans les fournisseurs
     *
     * @param  mixed $notices
     * @return void
     */
    public function updateNotices(array $notices, int $supplierId, int $productId) : void {  
        $this->supplierProductService->updateNotices($notices, $supplierId, $productId);
    }
    
    /**
     * addSupplierProduct Ajoute un nouveau produit au fournisseur
     *
     * @param  mixed $data
     * @return void
     */
    public function addSupplierProduct(array $data) : void {
        $product = $this->productService->updateOneProductData($data);
        $this->supplierProductService->create($product);
    }
    
    /**
     * Crée un nouveau fournisseur avec tous les produits qu'il vend
     * 
     * @param array $data
     * @return array
     */
    public function createSupplier(array $data) : Supplier {
        return DB::transaction(function() use ($data) {
            $supplier = $this->supplierRepository->create($data);
            $data['products'] = $this->productService->updateProductData($data['products'], $data['project_id']);
            foreach ($data['products'] as $product) {
                $product['supplier_id'] = $supplier->id;
                $this->supplierProductService->create($product);
            }
            $supplier['products'] = $data['products'];
            return $supplier;
        });
    }


    /**
     * Récupère tous les fournisseurs vendant des produits précis
     * 
     * @param array $products l'identifiant des produits
     * @return Collection
     */
    public function getSupplierByProducts(array $data) : LengthAwarePaginator {
        $products = array_map('intval', $data['products'] ?? []);
        if (count($products) === 0) {
            return $this->supplierRepository->findByProjectId(
                (int) $data['project_id'],
                $data['search'] ?? ''
            );
        }
        return $this->supplierRepository->findByProduct(
            $products,
            $data['search'] ?? ''
        );
    }

    public function getAllSupplierByProject(int $projectId) : Collection {
        return $this->supplierRepository->findAllByProjectId($projectId);
    }
    
    /**
     * getSupplierById Récupère le fournisseur par son identifiant
     *
     * @param  mixed $id
     * @return VSuppliersWithJsonProducts
     */
    public function getSupplierById(int $id) : ?VSuppliersWithJsonProducts {
        return $this->supplierRepository->findById($id);
    }

    
    /**
     * updateSupplier Met à jour les informations du fournisseurs
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function updateSupplier(array $data, int $id) : void {
        $this->supplierRepository->update($data, $id);
    }
   

}
