<?php

namespace App\Repositories;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use Illuminate\Support\Facades\DB;

class InvoiceRepository
{
    protected $model;

    public function __construct(Invoice $invoice)
    {
        $this->model = $invoice;
    }

    public function getAllByProject($projectId, $perPage = 6)
    {
        return $this->model
            ->with('items', 'project')
            ->where('project_id', $projectId)
            ->orderByDesc('date')
            ->paginate($perPage);
    }

    public function findById($id)
    {
        return $this->model->with('items', 'project')->findOrFail($id);
    }

    public function create(array $data): Invoice
    {
        $items = $this->buildItemRows($data['items'] ?? []);
        unset($data['items']);

        $data['paid_amount'] = $data['paid_amount'] ?? 0;
        $data['signatory_name'] = $data['signatory_name'] ?? null;
        $data['signatory_position'] = $data['signatory_position'] ?? null;
        // Total calculé en PHP : plus besoin de relire les lignes ni de mettre à jour la facture après coup
        $data['total_amount'] = $this->sumTotals($items);
        $data['remaining_amount'] = max($data['total_amount'] - $data['paid_amount'], 0);

        return DB::transaction(function () use ($data, $items) {
            $invoice = $this->model->create($data);
            $this->insertItems($invoice, $items);

            return $invoice->load('items', 'project');
        });
    }

    public function update(Invoice $invoice, array $data): Invoice
    {
        return DB::transaction(function () use ($invoice, $data) {
            if (isset($data['items'])) {
                $items = $this->buildItemRows($data['items']);
                unset($data['items']);

                $invoice->items()->delete();
                $this->insertItems($invoice, $items);

                $data['total_amount'] = $this->sumTotals($items);
                $data['remaining_amount'] = max($data['total_amount'] - ($data['paid_amount'] ?? $invoice->paid_amount), 0);
            }

            $invoice->update($data);

            return $invoice->load('items', 'project');
        });
    }

    /**
     * Lignes de facture prêtes à insérer, avec leur total (même calcul que InvoiceItem::booted).
     *
     * @param  array<int, array{designation: string, unit_price: mixed, quantity: mixed}>  $items
     * @return array<int, array<string, mixed>>
     */
    private function buildItemRows(array $items): array
    {
        return array_map(fn (array $item) => [
            'designation' => $item['designation'],
            'unit_price' => $item['unit_price'],
            'quantity' => $item['quantity'],
            'total' => round($item['unit_price'] * $item['quantity'], 2),
        ], array_values($items));
    }

    private function sumTotals(array $items): float
    {
        return round(array_sum(array_column($items, 'total')), 2);
    }

    /**
     * Une seule requête pour toutes les lignes (insert() ne remplit pas les horodatages, on les fixe ici).
     */
    private function insertItems(Invoice $invoice, array $items): void
    {
        if (empty($items)) {
            return;
        }

        $now = now();
        InvoiceItem::insert(array_map(fn (array $item) => $item + [
            'invoice_id' => $invoice->id,
            'created_at' => $now,
            'updated_at' => $now,
        ], $items));
    }

    public function delete($id)
    {
        $invoice = $this->findById($id);

        return $invoice->delete();
    }

    /**
     * Génération automatique de référence unique
     */
    public function generateReference($projectId)
    {
        $year = now()->format('Y');
        $prefix = "FAC-{$year}-";
        $nextNumber = 1;

        // 1 requête pour toutes les références de l'année (au lieu d'une par numéro déjà pris)
        $taken = array_flip($this->model->withTrashed()
            ->where('project_id', $projectId)
            ->where('reference', 'like', $prefix.'%')
            ->pluck('reference')
            ->all());

        do {
            $reference = $prefix.str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
            $nextNumber++;
        } while (isset($taken[$reference]));

        return $reference;
    }
}
