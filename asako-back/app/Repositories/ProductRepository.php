<?php

namespace App\Repositories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ProductRepository
{
    protected $model;

    public function __construct(Product $model)
    {
        $this->model = $model;
    }

    /**
     * findByProjectId Récherche tous les produits dans un projet
     *
     * @param  mixed  $projectId
     */
    public function findByProjectId(int $projectId): Collection
    {
        return $this->model
            ->where('project_id', $projectId)
            ->whereNull('delete_at')
            ->orderBy('name', 'asc')
            ->get();
    }

    /**
     * Enregistre un nouveau produit
     *
     * @param  array  $data  les informations du nouveau produit
     * @return Product le nouveau produit
     */
    public function create(array $data): Product
    {
        return $this->model->create($data);
    }

    /**
     * Récupère le produit par rapport à son nom
     *
     * @param  string  $name  le nom du produit
     * @return Product le produit demandé
     */
    public function findByName(string $name): ?Product
    {
        return $this->model->where(['name' => $name])->first();
    }

    /**
     * Récupère le produit par rapport à son nom si il existe sinon il crée un nouveau produit
     *
     * @param  array  $product  ['name' => ..., 'project_id' => ...]
     */
    /**
     * Identifiants des produits portant ces noms dans le projet, créés s'ils n'existent pas,
     * en un nombre fixe de requêtes (au lieu d'un firstOrCreate par produit).
     *
     * Les noms sont comparés par la base (même collation que firstOrCreate : sans casse ni accents),
     * et un produit existant est repris même s'il est supprimé, comme avant.
     *
     * @param  string[]  $names
     * @return array<int, int> identifiant du produit pour chaque clé de $names
     */
    public function findOrCreateManyByName(array $names, int $projectId): array
    {
        $ids = $this->findIdsByName($names, $projectId);

        $missing = array_diff_key($names, $ids);
        if (! empty($missing)) {
            // L'index unique (project_id, nom actif) écarte les doublons entre noms nouveaux (ex. « Riz » / « riz »)
            Product::insertOrIgnore(array_map(fn ($name) => ['name' => $name, 'project_id' => $projectId], array_values($missing)));
            $ids += $this->findIdsByName($missing, $projectId);
        }

        if (count($ids) !== count($names)) {
            throw new \RuntimeException('Impossible de créer certains produits.');
        }

        return $ids;
    }

    /**
     * @param  string[]  $names
     * @return array<int, int> identifiant du premier produit correspondant, pour chaque clé de $names trouvée
     */
    private function findIdsByName(array $names, int $projectId): array
    {
        if (empty($names)) {
            return [];
        }

        // Table dérivée (clé, nom) jointe aux produits : la comparaison des noms reste faite par MariaDB
        $rows = implode(' UNION ALL ', array_fill(0, count($names), 'SELECT ? AS k, ? AS name'));
        $bindings = [];
        foreach ($names as $key => $name) {
            array_push($bindings, $key, $name);
        }
        $bindings[] = $projectId;

        $found = DB::select(
            "SELECT t.k, MIN(p.id) AS id FROM ({$rows}) t
             JOIN products p ON p.name = t.name AND p.project_id = ?
             GROUP BY t.k",
            $bindings
        );

        $ids = [];
        foreach ($found as $row) {
            $ids[$row->k] = (int) $row->id;
        }

        return $ids;
    }

    public function findOrCreate(array $product): Product
    {
        $product = Product::firstOrCreate(
            ['name' => $product['name'], 'project_id' => $product['project_id']],
            ['name' => $product['name'], 'project_id' => $product['project_id']],
        );

        return $product;
    }
}
