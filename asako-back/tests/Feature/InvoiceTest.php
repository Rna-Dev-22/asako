<?php

namespace Tests\Feature;

use App\Models\User;
use App\Repositories\InvoiceRepository;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\CreatesProjectData;
use Tests\TestCase;

/**
 * Factures : création et modification en transaction, lignes insérées en une requête,
 * totaux calculés en PHP, référence générée en une requête.
 */
class InvoiceTest extends TestCase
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
    }

    public function test_la_creation_calcule_les_totaux_et_renvoie_les_lignes(): void
    {
        $invoice = $this->storeInvoice([
            ['designation' => 'Clavier', 'unit_price' => 12.5, 'quantity' => 3],
            ['designation' => 'Souris', 'unit_price' => 10, 'quantity' => 1],
        ], 20)->assertCreated()->json('data');

        $this->assertSame('FAC-'.now()->format('Y').'-001', $invoice['reference']);
        $this->assertEquals(47.5, $invoice['total_amount']);
        $this->assertEquals(20, $invoice['paid_amount']);
        $this->assertEquals(27.5, $invoice['remaining_amount']);
        $this->assertSame(['Clavier', 'Souris'], array_column($invoice['items'], 'designation'));
        $this->assertEquals([37.5, 10], array_column($invoice['items'], 'total'));
        $this->assertNotNull($invoice['items'][0]['created_at']);

        $this->assertEquals(47.5, DB::table('invoices')->where('id', $invoice['id'])->value('total_amount'));
        $this->assertEquals(27.5, DB::table('invoices')->where('id', $invoice['id'])->value('remaining_amount'));
    }

    public function test_les_lignes_sont_inserees_en_une_seule_requete(): void
    {
        $items = array_map(fn ($i) => ['designation' => "Article {$i}", 'unit_price' => $i, 'quantity' => 2], range(1, 10));

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->storeInvoice($items)->assertCreated();
        $log = collect(DB::getQueryLog());
        DB::disableQueryLog();

        $this->assertCount(1, $log->filter(fn ($q) => str_starts_with($q['query'], 'insert into `invoice_items`')));
        $this->assertCount(0, $log->filter(fn ($q) => str_starts_with($q['query'], 'update `invoices`')));
        // Une seule lecture des références existantes, quel que soit leur nombre
        $this->assertCount(1, $log->filter(fn ($q) => str_contains($q['query'], '`reference`')
            && str_starts_with($q['query'], 'select')));
    }

    public function test_la_reference_suit_les_numeros_deja_pris_y_compris_supprimes(): void
    {
        $year = now()->format('Y');
        $this->insertInvoice("FAC-{$year}-001");
        $this->insertInvoice("FAC-{$year}-002", now());
        $this->insertInvoice("FAC-{$year}-004");

        $this->assertSame("FAC-{$year}-003", app(InvoiceRepository::class)->generateReference($this->projectId));
    }

    public function test_une_erreur_sur_une_ligne_annule_toute_la_facture(): void
    {
        $before = DB::table('invoices')->count();

        try {
            app(InvoiceRepository::class)->create([
                'project_id' => $this->projectId,
                'reference' => 'FAC-TEST-001',
                'date' => '2026-12-01',
                'client_name' => 'Client',
                'items' => [
                    ['designation' => 'Valide', 'unit_price' => 5, 'quantity' => 1],
                    ['designation' => null, 'unit_price' => 5, 'quantity' => 1],
                ],
            ]);
            $this->fail('La création aurait dû échouer');
        } catch (\Illuminate\Database\QueryException $e) {
            // attendu : designation ne peut pas être nulle
        }

        $this->assertSame($before, DB::table('invoices')->count(), 'la facture ne doit pas rester sans ses lignes');
    }

    public function test_la_modification_remplace_les_lignes_et_recalcule_les_totaux(): void
    {
        $id = $this->storeInvoice([['designation' => 'Ancien', 'unit_price' => 100, 'quantity' => 1]])->json('data.id');

        $invoice = $this->actingAsJwt($this->member)
            ->putJson("/api/v1/projects/{$this->projectId}/invoices/{$id}", [
                'client_name' => 'Client modifié',
                'paid_amount' => 5,
                'signatory_name' => 'Rabe',
                'items' => [
                    ['designation' => 'Nouveau', 'unit_price' => 7.25, 'quantity' => 4],
                ],
            ])
            ->assertOk()
            ->json('data');

        $this->assertSame('Client modifié', $invoice['client_name']);
        $this->assertSame('Rabe', $invoice['signatory_name']);
        $this->assertEquals(29, $invoice['total_amount']);
        $this->assertEquals(24, $invoice['remaining_amount']);
        $this->assertSame(['Nouveau'], array_column($invoice['items'], 'designation'));
        $this->assertSame(1, DB::table('invoice_items')->where('invoice_id', $id)->count());
    }

    public function test_la_modification_sans_lignes_garde_les_lignes_et_recalcule_le_reste(): void
    {
        $id = $this->storeInvoice([['designation' => 'Article', 'unit_price' => 50, 'quantity' => 2]])->json('data.id');

        $invoice = $this->actingAsJwt($this->member)
            ->putJson("/api/v1/projects/{$this->projectId}/invoices/{$id}", [
                'client_name' => 'Client',
                'paid_amount' => 30,
            ])
            ->assertOk()
            ->json('data');

        $this->assertEquals(100, $invoice['total_amount']);
        $this->assertEquals(70, $invoice['remaining_amount']);
        $this->assertCount(1, $invoice['items']);
    }

    private function storeInvoice(array $items, float $paid = 0)
    {
        return $this->actingAsJwt($this->member)
            ->postJson("/api/v1/projects/{$this->projectId}/invoices", [
                'date' => '2026-12-01',
                'client_name' => 'Client',
                'paid_amount' => $paid,
                'items' => $items,
            ]);
    }

    private function insertInvoice(string $reference, $deletedAt = null): void
    {
        DB::table('invoices')->insert([
            'project_id' => $this->projectId,
            'reference' => $reference,
            'date' => '2026-01-01',
            'deleted_at' => $deletedAt,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
