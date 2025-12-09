<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'project_id' => $this->project_id,
            'project_name' => $this->project->name ?? null,
            'reference' => $this->reference,
            'date' => $this->date ? $this->date->format('Y-m-d') : null,
            'client_name' => $this->client_name,
            'client_phone' => $this->client_phone,
            'client_id'   => $this->client_id,
            'total_amount' => (float) $this->total_amount,
            'paid_amount' => (float) $this->paid_amount,
            'remaining_amount' => (float) $this->remaining_amount,
            'notes' => $this->notes,
            'signatory_name' => $this->signatory_name,
            'signatory_position' => $this->signatory_position,
            'items' => InvoiceItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
            'updated_at' => $this->updated_at ? $this->updated_at->toISOString() : null,
        ];
    }
}