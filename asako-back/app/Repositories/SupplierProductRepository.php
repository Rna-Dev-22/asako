<?php

namespace App\Repositories;

use App\Models\SupplierProduct;
use Carbon\Carbon;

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
     * @param  mixed  $supplierId
     * @param  mixed  $productId
     */
    public function delete(int $supplierId, int $productId): void
    {
        $supplierProduct = $this->model
            ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
            ->first();
        $supplierProduct->update(['deleted_at' => Carbon::now()]);
    }

    /**
     * update Met à jour les informations d'un produit d'un fournisseur
     *
     * @param  mixed  $data
     * @param  mixed  $supplierId
     * @param  mixed  $productId
     */
    public function update(array $data, int $supplierId, int $productId): void
    {
        $supplierProduct = $this->model
            ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
            ->first();
        $supplierProduct->update($data);
    }

    /**
     * updateNotice Met à jour les avis d'un fournisseur pour un produit
     *
     * @param  mixed  $notice
     * @param  mixed  $supplierId
     * @param  mixed  $productId
     */
    public function updateNotice(array $notice, int $supplierId, int $productId): void
    {
        $supplierProduct = $this->model
            ->where(['supplier_id' => $supplierId, 'product_id' => $productId])
            ->first();
        $supplierProduct->update($notice);
    }

    /**
     * Enregistre un nouveau produit pour un fournisseur
     *
     * @param  array  $data  les informations du nouveau produit et du fournisseur
     * @return SupplierProduct le produit du fournisseur
     */
    public function create(array $data): SupplierProduct
    {
        return $this->model->create($data);
    }

    /**
     * Insère plusieurs produits d'un fournisseur en une requête (au lieu d'un create par produit).
     * Comme create() : seules les colonnes de $fillable sont gardées et notices est encodé en JSON.
     *
     * @param  array<int, array<string, mixed>>  $rows
     */
    public function createMany(array $rows): void
    {
        if (empty($rows)) {
            return;
        }

        // Mêmes colonnes pour toutes les lignes (exigé par insert()), absentes = NULL comme avec create()
        $columns = array_diff($this->model->getFillable(), ['deleted_at']);
        $this->model->insert(array_map(function (array $row) use ($columns) {
            $values = [];
            foreach ($columns as $column) {
                $values[$column] = $row[$column] ?? null;
            }
            $values['notices'] = $values['notices'] === null ? null : json_encode($values['notices']);

            return $values;
        }, array_values($rows)));
    }
}
