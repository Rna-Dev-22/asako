<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\DashboardService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Compteurs du dashboard : nb-members renvoie le nombre de membres, nb-orders celui des commandes.
 */
class DashboardCountersTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);

        $this->mock(DashboardService::class, function ($mock) {
            $mock->shouldReceive('getNbMemberInProject')->with($this->projectId)->andReturn(7);
            $mock->shouldReceive('getNbOrderInProject')->with($this->projectId)->andReturn(3);
        });
    }

    public function test_nb_members_renvoie_le_nombre_de_membres(): void
    {
        $response = $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->projectId}/nb-members")
            ->assertOk();

        $this->assertSame(7, $response->json());
    }

    public function test_nb_orders_renvoie_le_nombre_de_commandes(): void
    {
        $response = $this->actingAsJwt($this->member)
            ->getJson("/api/v1/projects/{$this->projectId}/nb-orders")
            ->assertOk();

        $this->assertSame(3, $response->json());
    }
}
