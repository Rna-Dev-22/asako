<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Produits : GET v1/products (tous les projets) demande une connexion, le filtre des commandes passe par
 * GET v1/projects/{projectId}/products, et la création / modification / suppression sont réservées
 * aux membres du projet du produit. GET v1/products/{id} reste public (catalogue).
 */
class ProductAccessTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    private int $otherProjectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);
        $this->otherProjectId = $this->createProject($this->createUser());
    }

    public function test_la_liste_de_tous_les_produits_demande_une_connexion(): void
    {
        $this->getJson('/api/v1/products')->assertUnauthorized();
    }

    public function test_les_produits_du_projet_sont_seuls_renvoyes_sans_les_supprimes(): void
    {
        $this->createProduct($this->projectId, 'Riz');
        $this->createProduct($this->projectId, 'Huile');
        $this->createProduct($this->projectId, 'Supprimé', now());
        $this->createProduct($this->otherProjectId, 'Autre projet');

        $products = $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->projectId}/products")
            ->assertOk()
            ->json();

        $this->assertSame(['Huile', 'Riz'], array_column($products, 'name'));
    }

    public function test_les_produits_d_un_autre_projet_sont_refuses(): void
    {
        $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->otherProjectId}/products")
            ->assertStatus(403);
    }

    public function test_l_ecriture_demande_une_connexion(): void
    {
        $productId = $this->createProduct($this->projectId, 'Riz');

        $this->postJson('/api/v1/products', ['name' => 'Sucre', 'project_id' => $this->projectId])->assertUnauthorized();
        $this->putJson("/api/v1/products/{$productId}", ['name' => 'Pirate'])->assertUnauthorized();
        $this->deleteJson("/api/v1/products/{$productId}")->assertUnauthorized();

        $this->assertSame('Riz', DB::table('products')->where('id', $productId)->value('name'));
        $this->assertNull(DB::table('products')->where('id', $productId)->value('delete_at'));
        $this->assertFalse(DB::table('products')->where('name', 'Sucre')->exists());
    }

    public function test_un_membre_cree_modifie_et_supprime_les_produits_de_son_projet(): void
    {
        $id = $this->actingAsJwt($this->member)
            ->postJson('/api/v1/products', ['name' => 'Sucre', 'project_id' => $this->projectId])
            ->assertCreated()
            ->json('id');

        $this->actingAsJwt($this->member)
            ->putJson("/api/v1/products/{$id}", ['name' => 'Sucre roux'])
            ->assertOk();
        $this->assertSame('Sucre roux', DB::table('products')->where('id', $id)->value('name'));

        $this->actingAsJwt($this->member)->deleteJson("/api/v1/products/{$id}")->assertOk();
        $this->assertNotNull(DB::table('products')->where('id', $id)->value('delete_at'));
    }

    public function test_un_non_membre_ne_peut_pas_ecrire_dans_un_autre_projet(): void
    {
        $productId = $this->createProduct($this->otherProjectId, 'Autre');

        $this->actingAsJwt($this->member)
            ->postJson('/api/v1/products', ['name' => 'Intrus', 'project_id' => $this->otherProjectId])
            ->assertStatus(403);
        $this->actingAsJwt($this->member)
            ->putJson("/api/v1/products/{$productId}", ['name' => 'Pirate'])
            ->assertStatus(403);
        $this->actingAsJwt($this->member)
            ->deleteJson("/api/v1/products/{$productId}")
            ->assertStatus(403);

        $this->assertFalse(DB::table('products')->where('name', 'Intrus')->exists());
        $this->assertSame('Autre', DB::table('products')->where('id', $productId)->value('name'));
        $this->assertNull(DB::table('products')->where('id', $productId)->value('delete_at'));
    }

    public function test_un_produit_inexistant_renvoie_404(): void
    {
        $this->actingAsJwt($this->member)->putJson('/api/v1/products/999999999', ['name' => 'X'])->assertNotFound();
        $this->actingAsJwt($this->member)->deleteJson('/api/v1/products/999999999')->assertNotFound();
    }

    public function test_le_detail_d_un_produit_reste_public_pour_le_catalogue(): void
    {
        $productId = $this->createProduct($this->projectId, 'Riz');

        $this->getJson("/api/v1/products/{$productId}")->assertOk()->assertJsonPath('name', 'Riz');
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
