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

    public function create(array $data)
    {
        $items = $data['items'] ?? [];
        unset($data['items']);

        
        $data['total_amount'] = 0;
        $data['paid_amount'] = $data['paid_amount'] ?? 0;
        $data['signatory_name'] = $data['signatory_name'] ?? null;
        $data['signatory_position'] = $data['signatory_position'] ?? null;
        $invoice = $this->model->create($data);

        
        foreach ($items as $item) {
            $invoice->items()->create([
                'designation' => $item['designation'],
                'unit_price' => $item['unit_price'],
                'quantity' => $item['quantity'],
                'total' => $item['unit_price'] * $item['quantity'],
            ]);
        }

        
        $totalAmount = $invoice->items->sum('total');
        $remainingAmount = max($totalAmount - $data['paid_amount'], 0);

        
        $invoice->update([
            'total_amount' => $totalAmount,
            'remaining_amount' => $remainingAmount,
        ]);

        return $invoice->fresh('items'); 
    }

    public function update($id, array $data)
    {
        $invoice = $this->findById($id);
        
        
        if (isset($data['items'])) {
            $items = $data['items'];
            unset($data['items']);
            

            $invoice->items()->delete();
            
            
            foreach ($items as $item) {
                $invoice->items()->create([
                    'designation' => $item['designation'],
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'total' => $item['unit_price'] * $item['quantity'],
                ]);
            }
            

            $totalAmount = $invoice->items()->sum('total');
            $data['total_amount'] = $totalAmount;
            $data['remaining_amount'] = max($totalAmount - ($data['paid_amount'] ?? $invoice->paid_amount), 0);
        }
        if (isset($data['signatory_name'])) {
            $invoice->signatory_name = $data['signatory_name'];
        }
        if (isset($data['signatory_position'])) {
            $invoice->signatory_position = $data['signatory_position'];
        }
        
        $invoice->update($data);
        $invoice->save();
        
        return $invoice->fresh('items');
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