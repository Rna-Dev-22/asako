<?php

namespace App\Services;

use App\Repositories\SupplierProductRepository;

class SupplierProductService
{
    protected $supplierProductRepository;
    public function __construct(SupplierProductRepository $supplierProductRepository)
    {
        $this->supplierProductRepository = $supplierProductRepository;
    }

        
    /**
     * deleteSupplierProduct Supprime le produit du fournisseur
     *
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function deleteSupplierProduct(int $supplierId, int $productId) : void {
        $this->supplierProductRepository->delete($supplierId, $productId);
    }
    
    /**
     * updateSupplierProduct Met à jour le produit du fournisseur
     *
     * @param  mixed $data
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function updateSupplierProduct(array $data, int $supplierId, int $productId) : void {
        $this->supplierProductRepository->update($data, $supplierId, $productId);
    }

    /**
     * updateNoticesMet à jour les avis pour un produit d'un fournisseurs
     *
     * @param  mixed $notices
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function updateNotices(array $notices, int $supplierId, int $productId) : void {
        $this->supplierProductRepository->updateNotice($notices, $supplierId, $productId);
    }

    /**
     * Enregistre un nouveau produit pour le fournisseur
     * 
     * @param  array $data
     */
    public function create(array $data) {
        $this->supplierProductRepository->create($data);
    }

    


}
