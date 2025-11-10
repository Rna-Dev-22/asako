<?php

namespace App\Repositories;

use App\Models\Invoice;

class InvoiceRepository
{
    protected $model;

    public function __construct(Invoice $invoice)
    {
        $this->model = $invoice;
    }

    public function getAllByProject($projectId, $perPage = 15)
    {
        return $this->model
            ->where('project_id', $projectId)
            ->orderByDesc('date')
            ->paginate($perPage);
    }

    public function findById($id)
    {
        return $this->model->findOrFail($id);
    }

    public function create(array $data)
    {
        return $this->model->create($data);
    }

    public function update($id, array $data)
    {
        $invoice = $this->findById($id);
        $invoice->fill($data);
        $invoice->save();
        return $invoice;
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
    do {
        $reference = $prefix . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
        $exists = $this->model->withTrashed()
            ->where('project_id', $projectId)
            ->where('reference', $reference)
            ->exists();
        $nextNumber++;
    } while ($exists);

    return $reference;
}

}
