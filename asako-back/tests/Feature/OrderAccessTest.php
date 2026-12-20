<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Une commande n'est lisible et modifiable que depuis son propre projet
 * (v1/projects/{projectId}/orders/{orderId}).
 */
class OrderAccessTest extends TestCase
{
    use CreatesProjectData;
    use DatabaseTransactions;

    private User $member;

    private int $projectId;

    private int $otherProjectId;

    private int $otherOrderId;

    protected function setUp(): void
    {
        parent::setUp();

        $this->member = $this->createUser();
        $this->projectId = $this->createProject($this->member);

        $otherOwner = $this->createUser();
        $this->otherProjectId = $this->createProject($otherOwner);
        $this->otherOrderId = $this->createOrder($this->otherProjectId, $otherOwner, 'Client B');
    }

    public function test_un_membre_lit_et_modifie_une_commande_de_son_projet(): void
    {
        $orderId = $this->createOrder($this->projectId, $this->member, 'Client A');

        $this->actingAsJwt($this->member)
            ->getJson($this->url($this->projectId, $orderId))
            ->assertOk()
            ->assertJsonPath('client_name', 'Client A');

        $this->actingAsJwt($this->member)
            ->putJson($this->url($this->projectId, $orderId), $this->updatePayload())
            ->assertOk();

        $this->assertDatabaseHas('orders', ['id' => $orderId, 'client_name' => 'Client modifié']);
    }

    public function test_une_commande_d_un_autre_projet_ne_peut_pas_etre_lue(): void
    {
        $this->actingAsJwt($this->member)
            ->getJson($this->url($this->projectId, $this->otherOrderId))
            ->assertNotFound();
    }

    public function test_une_commande_d_un_autre_projet_ne_peut_pas_etre_modifiee(): void
    {
        $this->actingAsJwt($this->member)
            ->putJson($this->url($this->projectId, $this->otherOrderId), $this->updatePayload())
            ->assertNotFound();

        $this->assertDatabaseHas('orders', ['id' => $this->otherOrderId, 'client_name' => 'Client B']);
    }

    public function test_une_commande_inexistante_renvoie_404(): void
    {
        $this->actingAsJwt($this->member)
            ->getJson($this->url($this->projectId, 999999999))
            ->assertNotFound();

        $this->actingAsJwt($this->member)
            ->putJson($this->url($this->projectId, 999999999), $this->updatePayload())
            ->assertNotFound();
    }

    private function url(int $projectId, int $orderId): string
    {
        return "/api/v1/projects/{$projectId}/orders/{$orderId}";
    }

    private function createOrder(int $projectId, User $member, string $clientName): int
    {
        return DB::table('orders')->insertGetId([
            'project_id' => $projectId,
            'member_id' => $member->id,
            'client_name' => $clientName,
            'contact' => '0340000000',
            'location' => 'Antananarivo',
            'products' => json_encode([$this->product()]),
            'created_at' => now(),
            'total_price' => 20000,
            'state' => Order::ORDER_STATUS_PENDING,
        ]);
    }

    private function updatePayload(): array
    {
        return [
            'client_name' => 'Client modifié',
            'contact' => '0340000000',
            'delivery_date' => '2026-12-31',
            'location' => 'Antananarivo',
            'products' => [$this->product()],
            'member_id' => $this->member->id,
        ];
    }

    private function product(): array
    {
        return [
            'product_type' => 'T-shirt',
            'quantity' => 2,
            'unit_price' => 10000,
            'state' => Order::ORDER_STATUS_PENDING,
        ];
    }
}
