<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\CashMovementService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Mouvements de caisse d'un projet (v1/projects/{projectId}/cash-movements).
 */
class CashMovementTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    private int $registerId;

    private int $entreeTypeId;

    private int $sortieTypeId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);
        $this->registerId = $this->createCashRegister($this->projectId, $this->member);
        $this->entreeTypeId = $this->createCashMovementType($this->projectId, true);
        $this->sortieTypeId = $this->createCashMovementType($this->projectId, false);
    }

    public function test_une_vente_est_enregistree_en_entree_avec_les_remises_deduites(): void
    {
        // 3 x 10 000 = 30 000, moins 10 % (3 000) et 1 000 de remise fixe = 26 000
        $response = $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'quantity' => 3,
                'unit_price' => 10000,
                'discount_percentage' => 10,
                'discount_amount' => 1000,
            ]))
            ->assertCreated();

        $this->assertDatabaseHas('cash_movements', [
            'id' => $response->json('id'),
            'project_id' => $this->projectId,
            'total_inflow' => 26000,
            'total_outflow' => 0,
        ]);
    }

    public function test_un_achat_est_enregistre_en_sortie(): void
    {
        $response = $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'cash_movement_type_id' => $this->sortieTypeId,
                'quantity' => 2,
                'unit_price' => 5000,
            ]))
            ->assertCreated();

        $this->assertDatabaseHas('cash_movements', [
            'id' => $response->json('id'),
            'total_inflow' => 0,
            'total_outflow' => 10000,
        ]);
    }

    public function test_une_remise_superieure_au_montant_ne_rend_pas_le_total_negatif(): void
    {
        $response = $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'quantity' => 1,
                'unit_price' => 1000,
                'discount_amount' => 5000,
            ]))
            ->assertCreated();

        $this->assertDatabaseHas('cash_movements', ['id' => $response->json('id'), 'total_inflow' => 0]);
    }

    public function test_les_champs_obligatoires_sont_verifies(): void
    {
        $this->actingAsJwt($this->member)
            ->postJson($this->url(), [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'member_id', 'cash_register_id', 'cash_movement_type_id',
                'movement_date', 'product', 'quantity', 'unit_price',
            ]);
    }

    public function test_une_date_dans_le_futur_est_refusee(): void
    {
        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['movement_date' => now()->addDay()->toDateString()]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['movement_date']);
    }

    public function test_une_remise_de_plus_de_100_pourcent_est_refusee(): void
    {
        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['discount_percentage' => 150]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['discount_percentage']);
    }

    public function test_la_liste_ne_contient_que_les_mouvements_du_projet(): void
    {
        $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId, [
            'product' => 'Mon produit',
        ]);
        [$otherProjectId] = $this->createOtherProjectWithMovement('Produit d\'un autre projet');

        $products = collect(
            $this->actingAsJwt($this->member)->getJson($this->url())->assertOk()->json('data')
        )->pluck('product');

        $this->assertContains('Mon produit', $products);
        $this->assertNotContains('Produit d\'un autre projet', $products);
        $this->assertNotEquals($otherProjectId, $this->projectId);
    }

    public function test_un_membre_lit_un_mouvement_de_son_projet(): void
    {
        $id = $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId, [
            'product' => 'Mon produit',
        ]);

        $this->actingAsJwt($this->member)
            ->getJson($this->url($id))
            ->assertOk()
            ->assertJsonPath('id', $id)
            ->assertJsonPath('product', 'Mon produit');
    }

    public function test_un_mouvement_inexistant_renvoie_404(): void
    {
        $this->actingAsJwt($this->member)->getJson($this->url(999999999))->assertNotFound();
        $this->actingAsJwt($this->member)->deleteJson($this->url(999999999))->assertNotFound();
    }

    public function test_la_modification_recalcule_les_totaux(): void
    {
        $id = $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId);

        $this->actingAsJwt($this->member)
            ->putJson($this->url($id), $this->payload(['quantity' => 4, 'unit_price' => 2500, 'product' => 'Modifié']))
            ->assertOk();

        $this->assertDatabaseHas('cash_movements', [
            'id' => $id,
            'product' => 'Modifié',
            'total_inflow' => 10000,
        ]);
    }

    public function test_la_suppression_est_logique_et_retire_le_mouvement_de_la_liste(): void
    {
        $id = $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId, [
            'product' => 'A supprimer',
        ]);

        $this->actingAsJwt($this->member)->deleteJson($this->url($id))->assertOk();

        // La ligne reste en base (historique), marquée supprimée
        $this->assertDatabaseHas('cash_movements', ['id' => $id]);
        $this->assertNotNull(DB::table('cash_movements')->where('id', $id)->value('deleted_at'));

        $products = collect($this->actingAsJwt($this->member)->getJson($this->url())->json('data'))->pluck('product');
        $this->assertNotContains('A supprimer', $products);
    }

    // ─── Isolation entre projets : un mouvement d'un autre projet ne doit pas être
    //     accessible en passant par l'URL de son propre projet. ─────────────────

    public function test_on_ne_peut_pas_lire_un_mouvement_d_un_autre_projet_via_son_propre_projet(): void
    {
        [, $otherMovementId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->getJson($this->url($otherMovementId))
            ->assertNotFound()
            ->assertJsonMissing(['product' => 'Secret']);
    }

    public function test_on_ne_peut_pas_modifier_un_mouvement_d_un_autre_projet_via_son_propre_projet(): void
    {
        [, $otherMovementId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->putJson($this->url($otherMovementId), $this->payload(['product' => 'Piraté']))
            ->assertNotFound();

        $this->assertDatabaseHas('cash_movements', ['id' => $otherMovementId, 'product' => 'Secret']);
    }

    public function test_on_ne_peut_pas_supprimer_un_mouvement_d_un_autre_projet_via_son_propre_projet(): void
    {
        [, $otherMovementId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)->deleteJson($this->url($otherMovementId))->assertNotFound();

        $this->assertNull(DB::table('cash_movements')->where('id', $otherMovementId)->value('deleted_at'));
    }

    public function test_la_liste_d_une_caisse_du_projet_contient_ses_mouvements(): void
    {
        $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId, [
            'product' => 'Mon produit',
        ]);

        $products = collect(
            $this->actingAsJwt($this->member)->getJson($this->registerUrl($this->registerId))->assertOk()->json('data')
        )->pluck('product');

        $this->assertContains('Mon produit', $products);
    }

    public function test_on_ne_peut_pas_lire_les_mouvements_d_une_caisse_d_un_autre_projet_via_son_propre_projet(): void
    {
        [, , $otherRegisterId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->getJson($this->registerUrl($otherRegisterId))
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonMissing(['product' => 'Secret']);
    }

    public function test_on_ne_peut_pas_creer_un_mouvement_dans_la_caisse_d_un_autre_projet(): void
    {
        [, , $otherRegisterId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['cash_register_id' => $otherRegisterId]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cash_register_id']);
    }

    public function test_on_ne_peut_pas_utiliser_le_type_de_mouvement_d_un_autre_projet(): void
    {
        [, , , $otherTypeId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['cash_movement_type_id' => $otherTypeId]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cash_movement_type_id']);
    }

    public function test_le_responsable_doit_etre_membre_du_projet(): void
    {
        $outsider = $this->createUser();

        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['member_id' => $outsider->id]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['member_id']);
    }

    public function test_on_ne_peut_pas_deplacer_un_mouvement_vers_la_caisse_d_un_autre_projet(): void
    {
        $id = $this->createCashMovement($this->projectId, $this->member, $this->registerId, $this->entreeTypeId);
        [, , $otherRegisterId] = $this->createOtherProjectWithMovement('Secret');

        $this->actingAsJwt($this->member)
            ->putJson($this->url($id), $this->payload(['cash_register_id' => $otherRegisterId]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cash_register_id']);

        $this->assertDatabaseHas('cash_movements', ['id' => $id, 'cash_register_id' => $this->registerId]);
    }

    public function test_une_vente_sans_fournisseur_est_acceptee(): void
    {
        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload(['supplier_id' => null]))
            ->assertCreated();
    }

    public function test_un_achat_avec_un_fournisseur_du_projet_est_accepte(): void
    {
        $supplierId = $this->createSupplier($this->projectId);

        $response = $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'cash_movement_type_id' => $this->sortieTypeId,
                'supplier_id' => $supplierId,
            ]))
            ->assertCreated();

        $this->assertDatabaseHas('cash_movements', ['id' => $response->json('id'), 'supplier_id' => $supplierId]);
    }

    public function test_on_ne_peut_pas_utiliser_le_fournisseur_d_un_autre_projet(): void
    {
        $otherProjectId = $this->createProject($this->createUser());
        $foreignSupplierId = $this->createSupplier($otherProjectId);

        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'cash_movement_type_id' => $this->sortieTypeId,
                'supplier_id' => $foreignSupplierId,
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('supplier_id');
    }

    public function test_on_ne_peut_pas_utiliser_un_fournisseur_supprime(): void
    {
        $supplierId = $this->createSupplier($this->projectId, now());

        $this->actingAsJwt($this->member)
            ->postJson($this->url(), $this->payload([
                'cash_movement_type_id' => $this->sortieTypeId,
                'supplier_id' => $supplierId,
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('supplier_id');
    }

    /**
     * Une erreur inattendue doit renvoyer un 500, jamais un 200 : le mobile prendrait
     * sinon l'erreur pour une réussite (et supprimerait un mouvement saisi hors ligne).
     *
     * @dataProvider endpointsEnErreur
     */
    public function test_une_erreur_inattendue_renvoie_500(string $method, string $path, string $serviceMethod): void
    {
        $this->mock(CashMovementService::class)
            ->shouldReceive($serviceMethod)
            ->andThrow(new RuntimeException('Panne de la base'));

        $url = str_replace(
            ['{project}', '{register}'],
            [$this->projectId, $this->registerId],
            $path,
        );
        $body = $method === 'POST' || $method === 'PUT' ? $this->payload() : [];

        $this->actingAsJwt($this->member)
            ->json($method, $url, $body)
            ->assertStatus(500)
            ->assertJson(['message' => 'Panne de la base']);
    }

    public function endpointsEnErreur(): array
    {
        $base = '/api/v1/projects/{project}';

        return [
            'création' => ['POST', "{$base}/cash-movements", 'addCashMovement'],
            'liste' => ['GET', "{$base}/cash-movements", 'getCashMovementByProjectId'],
            'liste filtrée' => ['GET', "{$base}/cash-movements/filtered", 'getFilteredCashMovementByProject'],
            'options' => ['GET', "{$base}/cash-movements/options", 'getAllCashMovementOptionByProject'],
            'détail' => ['GET', "{$base}/cash-movements/1", 'getCashMovementById'],
            'mouvements d\'une caisse' => ['GET', "{$base}/cash-registers/{register}/cash-movements", 'getCashMovementByCashRegisterId'],
            'produits' => ['GET', "{$base}/cash-movements/products", 'getAllProductsByProject'],
            'modification' => ['PUT', "{$base}/cash-movements/1", 'updateCashMovement'],
            'suppression' => ['DELETE', "{$base}/cash-movements/1", 'deleteCashMovement'],
        ];
    }

    private function createSupplier(int $projectId, $deletedAt = null): int
    {
        return DB::table('suppliers')->insertGetId([
            'name' => 'Fournisseur de test',
            'contact' => json_encode(['phone' => '0340000000']),
            'project_id' => $projectId,
            'deleted_at' => $deletedAt,
        ]);
    }

    private function registerUrl(int $registerId): string
    {
        return "/api/v1/projects/{$this->projectId}/cash-registers/{$registerId}/cash-movements";
    }

    private function url(?int $movementId = null): string
    {
        return "/api/v1/projects/{$this->projectId}/cash-movements".($movementId ? "/{$movementId}" : '');
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'member_id' => $this->member->id,
            'cash_register_id' => $this->registerId,
            'cash_movement_type_id' => $this->entreeTypeId,
            'movement_date' => now()->toDateString(),
            'product' => 'Produit',
            'quantity' => 1,
            'unit_price' => 1000,
            'discount_amount' => 0,
            'discount_percentage' => 0,
        ], $overrides);
    }

    /**
     * Projet d'un autre utilisateur, avec une caisse, un type et un mouvement de caisse.
     *
     * @return array{0: int, 1: int, 2: int, 3: int} [id du projet, id du mouvement, id de la caisse, id du type]
     */
    private function createOtherProjectWithMovement(string $product): array
    {
        $otherOwner = $this->createUser();
        $otherProjectId = $this->createProject($otherOwner);
        $registerId = $this->createCashRegister($otherProjectId, $otherOwner);
        $typeId = $this->createCashMovementType($otherProjectId);
        $movementId = $this->createCashMovement($otherProjectId, $otherOwner, $registerId, $typeId, [
            'product' => $product,
        ]);

        return [$otherProjectId, $movementId, $registerId, $typeId];
    }
}
