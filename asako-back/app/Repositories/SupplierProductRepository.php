<?php

namespace App\Repositories;

use App\Models\SupplierProduct;
use Carbon\Carbon;
use Exception;
use Illuminate\Validation\ValidationException;

class SupplierProductRepository
{
    protected $model;

    public function __construct(SupplierProduct $model)
    {
        $this->model = $model;
    }
    
    /**
     * delete
     *
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function delete(int $supplierId, int $productId) : void {
        $supplierProduct = $this->model
        ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
        ->first();
        $supplierProduct->update(['deleted_at' => Carbon::now()]);
    }
    
    /**
     * update Met à jour les informations d'un produit d'un fournisseur
     *
     * @param  mixed $data
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function update(array $data, int $supplierId, int $productId) : void {
        $supplierProduct = $this->model
        ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
        ->first();
        $supplierProduct->update($data);
    }
    
    /**
     * updateNotice Met à jour les avis d'un fournisseur pour un produit
     *
     * @param  mixed $notice
     * @param  mixed $supplierId
     * @param  mixed $productId
     * @return void
     */
    public function updateNotice(array $notice, int $supplierId, int $productId) : void {
        $supplierProduct = $this->model
        ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
        ->first();
        $supplierProduct->update($notice);
    }

    /**
     * Enregistre un nouveau produit pour un fournisseur
     * 
     * @param array les informations du nouveau produit et du fournisseur
     * @return Product le nouveau produit et le fournisseur
     */
    public function create(array $data) : SupplierProduct {
        $supplierProduct = $this->model
        ->where(['supplier_id' => $data['supplier_id'], 'product_id' => $data['product_id']])
        ->first();
        if ($supplierProduct !== null && $supplierProduct->deleted_at !== null) {
            $data['deleted_at'] = null;
            $supplierProduct->update($data);
            return $supplierProduct;
        } else if ($supplierProduct !== null && $supplierProduct->deleted_at === null) {
            throw new ValidationException(['name' => ["Le produit est déjà définie dans le fournisseur"]]);
        }
        return $this->model->create($data);
    }
}
