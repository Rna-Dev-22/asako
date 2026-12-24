<?php

namespace Tests\Feature;

use App\Models\User;
use App\Repositories\ProductRepository;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * POST v1/suppliers : création d'un fournisseur et de ses produits en un nombre fixe de requêtes.
 * Les produits existants du projet sont repris (noms comparés par la base, sans casse ni accents),
 * les autres sont créés.
 */
class SupplierCreationTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $owner;

    private int $projectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = $this->createUser();
        $this->projectId = $this->createProject($this->owner);
    }

    public function test_les_produits_existants_sont_repris_et_les_nouveaux_crees(): void
    {
        $riz = $this->createProduct($this->projectId, 'Riz');
        $otherProjectId = $this->createProject($this->owner);
        $this->createProduct($otherProjectId, 'Huile');

        $response = $this->storeSupplier([
            $this->product('riz', 1000, ['Bon']),           // même produit que « Riz » (casse ignorée)
            $this->product('Huile', 5000, [], 'Bouteille'),  // existe dans un autre projet : créé ici
        ])->assertOk();

        $supplierId = $response->json('id');
        $huile = DB::table('products')->where('project_id', $this->projectId)->where('name', 'Huile')->value('id');
        $this->assertNotNull($huile);
        $this->assertSame(1, DB::table('products')->where('project_id', $this->projectId)->where('name', 'Riz')->count());

        $rows = DB::table('supplier_products')->where('supplier_id', $supplierId)->orderBy('id')->get();
        $this->assertSame([$riz, (int) $huile], $rows->pluck('product_id')->map(fn ($id) => (int) $id)->all());
        $this->assertEquals([1000, 5000], $rows->pluck('unit_price')->all());
        $this->assertSame(['Bon'], json_decode($rows[0]->notices, true));
        $this->assertSame('Bouteille', $rows[1]->description);
        $this->assertNull($rows[0]->description);

        $this->assertSame([$riz, (int) $huile], array_column($response->json('products'), 'product_id'));
    }

    public function test_deux_noms_nouveaux_identiques_ne_creent_qu_un_produit(): void
    {
        $this->storeSupplier([
            $this->product('Sucre', 100),
            $this->product('SUCRE', 120),
        ])->assertOk();

        $ids = DB::table('products')->where('project_id', $this->projectId)->where('name', 'Sucre')->pluck('id');
        $this->assertCount(1, $ids);
        $this->assertSame(2, DB::table('supplier_products')->where('product_id', $ids[0])->count());
    }

    public function test_le_nombre_de_requetes_ne_depend_pas_du_nombre_de_produits(): void
    {
        $this->createProduct($this->projectId, 'Produit 1');
        $products = array_map(fn ($i) => $this->product("Produit {$i}", $i * 10), range(1, 10));

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->storeSupplier($products)->assertOk();
        $log = collect(DB::getQueryLog());
        DB::disableQueryLog();

        $this->assertCount(1, $log->filter(fn ($q) => str_starts_with($q['query'], 'insert into `supplier_products`')));
        $this->assertCount(1, $log->filter(fn ($q) => str_starts_with($q['query'], 'insert ignore into `products`')));
        // recherche des produits existants, puis des produits créés (avant : 2 requêtes par produit)
        $this->assertCount(2, $log->filter(fn ($q) => str_contains($q['query'], 'JOIN products p')));
        $this->assertSame(10, DB::table('products')->where('project_id', $this->projectId)->count());
    }

    public function test_un_produit_supprime_de_meme_nom_est_repris_comme_avant(): void
    {
        // Même comportement que l'ancien firstOrCreate, qui ne filtrait pas les produits supprimés
        $deleted = $this->createProduct($this->projectId, 'Farine', now());

        $ids = app(ProductRepository::class)->findOrCreateManyByName(['a' => 'Farine'], $this->projectId);

        $this->assertSame(['a' => $deleted], $ids);
    }

    private function storeSupplier(array $products)
    {
        return $this->actingAsJwt($this->owner)->postJson('/api/v1/suppliers', [
            'name' => 'Fournisseur',
            'location' => 'Analakely',
            'contact' => ['phone' => '0340000000'],
            'project_id' => $this->projectId,
            'products' => $products,
        ]);
    }

    private function product(string $name, int $price, array $notices = [], ?string $description = null): array
    {
        return array_filter([
            'name' => $name,
            'unit_price' => $price,
            'notices' => $notices,
            'description' => $description,
        ], fn ($value) => $value !== null);
    }

    private function createProduct(int $projectId, string $name, $deletedAt = null): int
    {
        return DB::table('products')->insertGetId([
            'project_id' => $projectId,
            'name' => $name,
            'delete_at' => $deletedAt,
        ]);
    }
}
