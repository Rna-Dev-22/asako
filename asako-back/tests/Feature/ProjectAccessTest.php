<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Accès aux routes api/v1/projects/... (middleware EnsureProjectAccess) :
 * connexion obligatoire, et appartenance au projet quand l'URL en désigne un.
 */
class ProjectAccessTest extends TestCase
{
    // Chaque test est annulé à la fin (rollback) : la base n'est pas vidée.
    use DatabaseTransactions;

    private int $ownerId;

    private int $projectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->ownerId = $this->createUser('owner');

        $projectTypeId = DB::table('project_types')->insertGetId(['name' => 'BOUTIQUE']);
        $this->projectId = DB::table('projects')->insertGetId([
            'client_id' => $this->ownerId,
            'name' => 'Projet B',
            'description' => 'Projet du propriétaire',
            'project_type_id' => $projectTypeId,
            'adress' => 'Antananarivo',
            'phone_number' => '0340000000',
            'email' => 'projet-b@example.test',
        ]);
        $this->addMember($this->ownerId, $this->projectId);

        $registerId = DB::table('cash_registers')->insertGetId([
            'name' => 'Caisse B',
            'project_id' => $this->projectId,
            'created_by' => $this->ownerId,
        ]);
        $typeId = DB::table('cash_movement_types')->insertGetId([
            'name' => 'Vente',
            'movement' => 1,
            'project_id' => $this->projectId,
        ]);
        DB::table('cash_movements')->insert([
            'member_id' => $this->ownerId,
            'cash_register_id' => $registerId,
            'cash_movement_type_id' => $typeId,
            'product' => 'Produit confidentiel',
            'quantity' => 1,
            'unit_price' => 150000,
            'discount_amount' => 0,
            'discount_percentage' => 0,
            'total_inflow' => 150000,
            'total_outflow' => 0,
            'project_id' => $this->projectId,
            'movement_date' => now(),
        ]);
    }

    public function test_sans_token_l_acces_a_la_caisse_est_refuse(): void
    {
        $this->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(401);
    }

    public function test_un_non_membre_ne_voit_pas_la_caisse_du_projet(): void
    {
        $this->asUser($this->createUser('intrus'))
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(403);
    }

    public function test_un_membre_voit_la_caisse_de_son_projet(): void
    {
        $this->asUser($this->ownerId)
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertOk()
            ->assertJsonPath('data.0.product', 'Produit confidentiel');
    }

    public function test_un_membre_retire_du_projet_n_y_a_plus_acces(): void
    {
        $formerId = $this->createUser('ancien');
        $this->addMember($formerId, $this->projectId, now());

        $this->asUser($formerId)
            ->getJson("/api/v1/projects/{$this->projectId}/cash-movements")
            ->assertStatus(403);
    }

    public function test_un_non_membre_est_refuse_sur_une_route_avec_le_parametre_project(): void
    {
        $this->asUser($this->createUser('intrus'))
            ->getJson("/api/v1/projects/{$this->projectId}/shop-clients")
            ->assertStatus(403);
    }

    public function test_un_non_membre_ne_peut_pas_supprimer_le_projet_via_le_parametre_id(): void
    {
        $this->asUser($this->createUser('intrus'))
            ->deleteJson("/api/v1/projects/{$this->projectId}")
            ->assertStatus(403);

        $this->assertDatabaseHas('projects', ['id' => $this->projectId, 'deleted_at' => null]);
    }

    public function test_une_route_sans_projet_reste_accessible_a_un_utilisateur_connecte(): void
    {
        $response = $this->asUser($this->createUser('nouveau'))
            ->getJson('/api/v1/projects/types');

        $this->assertNotContains($response->status(), [401, 403]);
    }

    private function asUser(int $userId): self
    {
        $token = JWTAuth::fromUser(User::findOrFail($userId));

        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function createUser(string $name): int
    {
        return DB::table('users')->insertGetId([
            'first_name' => $name,
            'last_name' => 'Test',
            'mail' => $name.'-'.uniqid().'@ex.test',
            'role' => 'admin',
            'password' => bcrypt('password'),
        ]);
    }

    private function addMember(int $userId, int $projectId, $deletedAt = null): void
    {
        $roleId = DB::table('roles')->insertGetId(['name' => 'Membre']);
        DB::table('project_user_roles')->insert([
            'user_id' => $userId,
            'project_id' => $projectId,
            'role_id' => $roleId,
            'deleted_at' => $deletedAt,
        ]);
    }
}
