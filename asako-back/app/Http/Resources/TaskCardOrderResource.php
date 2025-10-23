<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskCardOrderResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'                => $this->id,
            'task_card_id'      => $this->task_card_id,
            'task_column_id'    => $this->task_column_id,
            'task_column_title' => $this->taskColumn->title ?? 'N/A',
            'client' => $this->client ? [
                'id'        => $this->client->id,
                'nom'       => $this->client->nom,
                'email'     => $this->client->email,
                'telephone' => $this->client->telephone,
                'adresse'   => $this->client->adresse,
            ] : null,
            'client_name'       => $this->client_name,
            'contact_number'    => $this->contact_number,
            'delivery_date'     => $this->delivery_date,
            'delivery_location' => $this->delivery_location,
            'product_type'      => $this->product_type,
            'price'             => $this->price,
            'is_paid'           => $this->is_paid,
            'created_at'        => $this->created_at,
        ];
    }
}
