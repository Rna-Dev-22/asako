<?php

namespace App\Repositories;

use App\Models\Supplier;
use App\Models\VSuppliersWithJsonProducts;
use App\Models\VSuppliersWithProducts;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class SupplierRepository
{
    protected $model;
    protected $vSuppliersWithProducts;
    protected $vSuppliersWithJsonProducts;

    public function __construct(Supplier $model, VSuppliersWithProducts $vSuppliersWithProducts, VSuppliersWithJsonProducts $vSuppliersWithJsonProducts)
    {
        $this->model = $model;
        $this->vSuppliersWithProducts = $vSuppliersWithProducts;
        $this->vSuppliersWithJsonProducts = $vSuppliersWithJsonProducts;
    }

    /**
     * Enregistre un nouveau Fournisseur dans la base de données
     *
     * @params array $data les informations du nouveau Fournisseur
     */
    public function create(array $data) : Supplier
    {
        return $this->model->create($data);
    }

    /**
     * Récupère les fournisseurs par rapport aux produits qu'ils vendent
     * 
     * @param array $products la liste des identifiants des produits
     * @return Collection
     */
    public function findByProduct(array $products, string $search = '') : LengthAwarePaginator {
        $query = $this->vSuppliersWithJsonProducts
            ->select('id', 'name', 'contact', 'location', 'opening_time', 'products', 'project_id')
            ->whereIn('id', function($subQuery) use ($products) {
                $subQuery->select('supplier_id')
                ->from('v_supplier_products_active')
                ->whereIn('product_id', $products);
            });

        if (!empty($search)) {
            $query->where('name', 'LIKE', "%{$search}%");
        }

        $data = $query
            ->groupBy('id', 'name', 'contact', 'location', 'opening_time', 'products', 'project_id')
            ->orderBy('name', 'asc')
            ->paginate(Supplier::SUPPLIER_PAGINATION);

        $this->transformProducts($data);
        return $data;
    }
    
    /**
     * findAll Cherche tous
     *
     * @return LengthAwarePaginator
     */
    public function findAll() : LengthAwarePaginator {
        return $this->vSuppliersWithJsonProducts
        ->select('id', 'name', 'contact', 'location', 'opening_time', 'products')
        ->groupBy('id', 'name', 'contact', 'location', 'opening_time', 'products')
        ->paginate(Supplier::SUPPLIER_PAGINATION);
    }

    private function transformProducts($data) {
        $data->getCollection()->transform(function ($supplier) {
            $products = collect($supplier->products ?? []);
            $supplier->products = $products->unique('id')->values()->all(); // supprime doublons par id
            return $supplier;
        });
    }
    
    /**
     * findByProjectId Recherche par rapport au projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function findByProjectId(int $projectId, string $search = '') : LengthAwarePaginator {
        $query = $this->vSuppliersWithJsonProducts
            ->where('project_id', $projectId)
            ->select('id', 'name', 'contact', 'location', 'opening_time', 'products', 'project_id');

        if (!empty($search)) {
            $query->where('name', 'LIKE', "%{$search}%");
        }

        $data = $query
            ->groupBy('id', 'name', 'contact', 'location', 'opening_time', 'products', 'project_id')
            ->orderBy('name', 'asc')
            ->paginate(Supplier::SUPPLIER_PAGINATION);

        $this->transformProducts($data);
        return $data;
    }
    
    /**
     * findAllByProjectId Recherche tous les fournisseurs dans un projet
     *
     * @param  mixed $projectId
     * @return Collection
     */
    public function findAllByProjectId(int $projectId) : Collection {
    return $this->vSuppliersWithJsonProducts
        ->where('project_id', $projectId)
        ->orderBy('name', 'asc')
        ->get();
}

    
    /**
     * findById Recherche le fournisseur par son identifiant
     *
     * @param  mixed $id
     * @return VSuppliersWithJsonProducts
     */
    public function findById(int $id) : ?VSuppliersWithJsonProducts {
        return $this->vSuppliersWithJsonProducts->find($id);
    }

    
    /**
     * update 
     *
     * @param  mixed $data
     * @param  mixed $id
     * @return void
     */
    public function update(array $data, int $id) : void {
        $supplier = $this->model->findOrFail($id);
        $supplier->update($data);
    }
}
