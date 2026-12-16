<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Accès aux routes api/v1/projects/... (middleware EnsureProjectAccess) :
 * connexion obligatoire, et appartenance au projet quand l'URL en désigne un.
 */
class ProjectAccessTest extends TestCase
{
    use CreatesProjectData;

    // Chaque test est annulé à la fin (rollback) : la base n'est pas vidée.
    use DatabaseTransactions;

    private User $owner;

    private int $projectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = $this->createUser();
        $this->projectId = $this->createProject($this->owner);
        $registerId = $this->createCashRegister($this->projectId, $this->owner);
        $typeId = $this->createCashMovementType($this->projectId);
        $this->createCashMovement($this->projectId, $this->owner, $registerId, $typeId, [
            'product' => 'Produit confidentiel',
        ]);
    }

    public function test_sans_token_l_acces_a_la_caisse_est_refuse(): void
    {
        $this->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(401);
    }

    public function test_un_non_membre_ne_voit_pas_la_caisse_du_projet(): void
    {
        $this->actingAsJwt($this->createUser())
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(403)
            // Code lu par le front pour déconnecter l'utilisateur et le renvoyer au login
            ->assertJsonPath('code', 'PROJECT_ACCESS_DENIED')
            ->assertJsonPath('message', 'Accès refusé à ce projet.');
    }

    public function test_un_membre_voit_la_caisse_de_son_projet(): void
    {
        $this->actingAsJwt($this->owner)
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertOk()
            ->assertJsonPath('data.0.product', 'Produit confidentiel');
    }

    public function test_un_membre_retire_du_projet_n_y_a_plus_acces(): void
    {
        $former = $this->createUser();
        $this->addMember($former, $this->projectId, now());

        $this->actingAsJwt($former)
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(403);
    }

    public function test_un_non_membre_est_refuse_sur_une_route_avec_le_parametre_project(): void
    {
        $this->actingAsJwt($this->createUser())
            ->getJson("/api/v1/projects/{$this->projectId}/shop-clients")
            ->assertStatus(403);
    }

    public function test_un_non_membre_ne_peut_pas_supprimer_le_projet_via_le_parametre_id(): void
    {
        $this->actingAsJwt($this->createUser())
            ->deleteJson("/api/v1/projects/{$this->projectId}")
            ->assertStatus(403);

        $this->assertDatabaseHas('projects', ['id' => $this->projectId, 'deleted_at' => null]);
    }

    public function test_une_route_sans_projet_reste_accessible_a_un_utilisateur_connecte(): void
    {
        $response = $this->actingAsJwt($this->createUser())
            ->getJson('/api/v1/projects/types');

        $this->assertNotContains($response->status(), [401, 403]);
    }
}
