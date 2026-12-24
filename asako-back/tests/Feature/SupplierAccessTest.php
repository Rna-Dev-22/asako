<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Routes v1/suppliers et v1/validate-supplier : connexion obligatoire,
 * et seuls les membres du projet d'un fournisseur peuvent le lire ou le modifier.
 */
class SupplierAccessTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    private int $supplierId;

    private int $productId;

    private int $otherProjectId;

    private int $otherSupplierId;

    private int $otherProductId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);
        [$this->supplierId, $this->productId] = $this->createSupplierWithProduct($this->projectId, 'Mon fournisseur', 'Riz');

        $this->otherProjectId = $this->createProject($this->createUser());
        [$this->otherSupplierId, $this->otherProductId] = $this->createSupplierWithProduct($this->otherProjectId, 'Fournisseur étranger', 'Riz');
    }

    public function test_toutes_les_routes_demandent_une_connexion(): void
    {
        $id = $this->supplierId;
        $product = $this->productId;

        $this->getJson("/api/v1/suppliers?project_id={$this->projectId}")->assertUnauthorized();
        $this->postJson('/api/v1/suppliers', [])->assertUnauthorized();
        $this->getJson("/api/v1/suppliers/{$id}")->assertUnauthorized();
        $this->putJson("/api/v1/suppliers/{$id}", [])->assertUnauthorized();
        $this->postJson("/api/v1/suppliers/{$id}/products", [])->assertUnauthorized();
        $this->putJson("/api/v1/suppliers/{$id}/products/{$product}/notices", [])->assertUnauthorized();
        $this->putJson("/api/v1/suppliers/{$id}/products/{$product}", [])->assertUnauthorized();
        $this->deleteJson("/api/v1/suppliers/{$id}/products/{$product}")->assertUnauthorized();
        $this->postJson('/api/v1/validate-supplier', [])->assertUnauthorized();
    }

    public function test_un_membre_lit_et_modifie_les_fournisseurs_de_son_projet(): void
    {
        $id = $this->supplierId;
        $product = $this->productId;

        $this->asMember()->getJson("/api/v1/suppliers/{$id}")->assertOk()->assertJsonPath('name', 'Mon fournisseur');
        $this->asMember()->putJson("/api/v1/suppliers/{$id}", ['name' => 'Renommé', 'location' => 'Ivato'])->assertOk();
        $this->asMember()->putJson("/api/v1/suppliers/{$id}/products/{$product}", ['unit_price' => 750])->assertOk();
        $this->asMember()->putJson("/api/v1/suppliers/{$id}/products/{$product}/notices", ['notices' => ['Bien']])->assertOk();
        $this->asMember()->postJson("/api/v1/suppliers/{$id}/products", [
            'name' => 'Sucre', 'unit_price' => 300, 'notices' => [], 'supplier_id' => $id, 'project_id' => $this->projectId,
        ])->assertOk();
        $this->asMember()->deleteJson("/api/v1/suppliers/{$id}/products/{$product}")->assertOk();

        $this->assertSame('Renommé', DB::table('suppliers')->where('id', $id)->value('name'));
        $this->assertTrue(DB::table('supplier_products')->where('supplier_id', $id)
            ->whereIn('product_id', DB::table('products')->where('name', 'Sucre')->select('id'))->exists());
    }

    public function test_un_non_membre_ne_peut_ni_lire_ni_modifier_un_fournisseur(): void
    {
        $id = $this->otherSupplierId;
        $product = $this->otherProductId;

        $this->asMember()->getJson("/api/v1/suppliers/{$id}")->assertStatus(403);
        $this->asMember()->putJson("/api/v1/suppliers/{$id}", ['name' => 'Pirate', 'location' => 'X'])->assertStatus(403);
        $this->asMember()->putJson("/api/v1/suppliers/{$id}/products/{$product}", ['unit_price' => 1])->assertStatus(403);
        $this->asMember()->putJson("/api/v1/suppliers/{$id}/products/{$product}/notices", ['notices' => ['Pirate']])->assertStatus(403);
        $this->asMember()->deleteJson("/api/v1/suppliers/{$id}/products/{$product}")->assertStatus(403);
        $this->asMember()->postJson("/api/v1/suppliers/{$id}/products", [
            'name' => 'Intrus', 'unit_price' => 1, 'notices' => [], 'supplier_id' => $id, 'project_id' => $this->otherProjectId,
        ])->assertStatus(403);

        $this->assertSame('Fournisseur étranger', DB::table('suppliers')->where('id', $id)->value('name'));
        $row = DB::table('supplier_products')->where('supplier_id', $id)->where('product_id', $product)->first();
        $this->assertEquals(500, $row->unit_price);
        $this->assertNull($row->deleted_at);
        $this->assertFalse(DB::table('products')->where('name', 'Intrus')->exists());
    }

    public function test_un_produit_ne_peut_pas_etre_cree_dans_un_autre_projet_que_celui_du_fournisseur(): void
    {
        // Membre des deux projets, mais le produit doit appartenir au projet du fournisseur
        $this->addMember($this->member, $this->otherProjectId);

        $this->asMember()->postJson("/api/v1/suppliers/{$this->supplierId}/products", [
            'name' => 'Mélangé', 'unit_price' => 1, 'notices' => [], 'supplier_id' => $this->supplierId, 'project_id' => $this->otherProjectId,
        ])->assertStatus(403);

        $this->assertFalse(DB::table('products')->where('name', 'Mélangé')->exists());
    }

    public function test_la_creation_et_la_liste_sont_limitees_aux_projets_du_membre(): void
    {
        $this->asMember()->postJson('/api/v1/suppliers', [
            'name' => 'Intrus', 'contact' => ['phone' => '034'], 'project_id' => $this->otherProjectId,
            'products' => [['name' => 'Riz', 'unit_price' => 1, 'notices' => []]],
        ])->assertStatus(403);
        $this->assertFalse(DB::table('suppliers')->where('name', 'Intrus')->exists());

        $this->asMember()->getJson("/api/v1/suppliers?project_id={$this->otherProjectId}")->assertStatus(403);

        // Filtre par produits : seuls les fournisseurs du projet demandé, même si l'id d'un produit étranger est donné
        $products = json_encode([$this->productId, $this->otherProductId]);
        $names = collect($this->asMember()
            ->getJson("/api/v1/suppliers?project_id={$this->projectId}&products={$products}")
            ->assertOk()
            ->json('data'))->pluck('name')->all();
        $this->assertSame(['Mon fournisseur'], $names);
    }

    public function test_un_fournisseur_inexistant_renvoie_404(): void
    {
        $this->asMember()->getJson('/api/v1/suppliers/999999999')->assertNotFound();
        $this->asMember()->deleteJson("/api/v1/suppliers/999999999/products/{$this->productId}")->assertNotFound();
    }

    private function asMember(): self
    {
        return $this->actingAsJwt($this->member);
    }

    /** @return array{int, int} [fournisseur, produit] */
    private function createSupplierWithProduct(int $projectId, string $name, string $productName): array
    {
        $supplierId = DB::table('suppliers')->insertGetId([
            'name' => $name,
            'contact' => json_encode(['phone' => '0340000000']),
            'location' => 'Analakely',
            'project_id' => $projectId,
        ]);
        $productId = DB::table('products')->insertGetId(['project_id' => $projectId, 'name' => $productName]);
        DB::table('supplier_products')->insert([
            'supplier_id' => $supplierId,
            'product_id' => $productId,
            'unit_price' => 500,
            'notices' => json_encode([]),
        ]);

        return [$supplierId, $productId];
    }
}
