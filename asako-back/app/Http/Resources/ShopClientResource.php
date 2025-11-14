<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShopClientResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray($request): array
    {
        return [
            'id'        => $this->id,
            'project_id'=> $this->project_id,
            'nom'       => $this->nom,
            'prenom'       => $this->nom,
            'email'     => $this->email,
            'telephone' => $this->telephone,
            'adresse'   => $this->adresse,
            'is_deleted'  => $this->deleted_at !== null,
            'deleted_at'  => $this->deleted_at,
            'created_at'=> $this->created_at,
            'updated_at'=> $this->updated_at,
        ];
    }
}
