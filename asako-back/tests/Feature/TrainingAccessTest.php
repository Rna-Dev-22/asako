<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Accès aux formations (api/v1/trainings) : connexion obligatoire, et appartenance au
 * projet de la formation ou au projet demandé.
 */
class TrainingAccessTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    private int $trainingId;

    private User $outsider;

    private int $otherProjectId;

    private int $otherTrainingId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);
        $this->trainingId = $this->createTraining($this->projectId);

        $this->outsider = $this->createUser();
        $this->otherProjectId = $this->createProject($this->outsider);
        $this->otherTrainingId = $this->createTraining($this->otherProjectId);
    }

    public function test_il_faut_etre_connecte(): void
    {
        $this->getJson("/api/v1/trainings?project_id={$this->projectId}")->assertUnauthorized();
        $this->getJson("/api/v1/trainings/{$this->trainingId}")->assertUnauthorized();
        $this->getJson('/api/v1/trainings/types')->assertUnauthorized();
    }

    public function test_un_membre_liste_les_formations_de_son_projet(): void
    {
        $response = $this->actingAsJwt($this->member)
            ->getJson("/api/v1/trainings?project_id={$this->projectId}")
            ->assertOk();

        $this->assertSame([$this->trainingId], array_column($response->json('data'), 'id'));
    }

    public function test_on_ne_peut_pas_lister_les_formations_d_un_autre_projet(): void
    {
        $this->actingAsJwt($this->member)
            ->getJson("/api/v1/trainings?project_id={$this->otherProjectId}")
            ->assertForbidden();
    }

    public function test_le_projet_peut_aussi_venir_de_l_en_tete_x_project_id(): void
    {
        $this->actingAsJwt($this->member)
            ->withHeader('X-Project-Id', (string) $this->otherProjectId)
            ->getJson('/api/v1/trainings/filtered')
            ->assertForbidden();
    }

    public function test_un_membre_lit_une_formation_de_son_projet(): void
    {
        $this->actingAsJwt($this->member)
            ->getJson("/api/v1/trainings/{$this->trainingId}")
            ->assertOk();
    }

    public function test_on_ne_peut_pas_lire_modifier_ni_supprimer_la_formation_d_un_autre_projet(): void
    {
        $client = $this->actingAsJwt($this->member);

        $client->getJson("/api/v1/trainings/{$this->otherTrainingId}")->assertForbidden();
        $client->getJson("/api/v1/trainings/{$this->otherTrainingId}/with-students")->assertForbidden();
        $client->getJson("/api/v1/trainings/{$this->otherTrainingId}/students/payment-status")->assertForbidden();
        $client->putJson("/api/v1/trainings/{$this->otherTrainingId}", ['nom' => 'Piratée'])->assertForbidden();
        $client->deleteJson("/api/v1/trainings/{$this->otherTrainingId}")->assertForbidden();

        $this->assertDatabaseHas('training', ['id' => $this->otherTrainingId, 'nom' => 'Formation de test', 'deleted_at' => null]);
    }

    public function test_on_ne_peut_pas_deplacer_sa_formation_vers_un_autre_projet(): void
    {
        $this->actingAsJwt($this->member)
            ->putJson("/api/v1/trainings/{$this->trainingId}", ['project_id' => $this->otherProjectId])
            ->assertForbidden();
    }

    public function test_on_ne_peut_pas_creer_une_formation_dans_un_autre_projet(): void
    {
        $this->actingAsJwt($this->member)
            ->postJson('/api/v1/trainings', ['project_id' => $this->otherProjectId, 'nom' => 'Intruse'])
            ->assertForbidden();

        $this->assertDatabaseMissing('training', ['nom' => 'Intruse']);
    }

    public function test_les_types_de_formation_sont_communs_a_tous_les_projets(): void
    {
        $this->actingAsJwt($this->member)->getJson('/api/v1/trainings/types')->assertOk();
    }

    private function createTraining(int $projectId): int
    {
        $typeId = DB::table('training_types')->insertGetId(['nom_type' => 'Type de test']);

        return DB::table('training')->insertGetId([
            'project_id' => $projectId,
            'nom' => 'Formation de test',
            'description' => 'Description',
            'duree_seance' => '2h',
            'duree_formation' => '3 mois',
            'training_type_id' => $typeId,
        ]);
    }
}
