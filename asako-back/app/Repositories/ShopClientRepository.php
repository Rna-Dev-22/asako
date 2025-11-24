<?php

namespace App\Repositories;

use App\Models\ShopClient;

class ShopClientRepository
{
    /**
     * Récupérer tous les clients pour un projet donné
     */
    public function getAllByProject($projectId)
    {
        return ShopClient::where('project_id', $projectId)->get();
    }

    /**
     * Créer un nouveau client
     */
    public function create(array $data)
    {
        return ShopClient::create($data);
    }

    /**
     * Trouver un client par ID et project_id
     */
    public function findByProject($projectId, $id)
    {
        return ShopClient::where('project_id', $projectId)->findOrFail($id);
    }

    /**
     * Mettre à jour un client
     */
    public function update(array $data, $projectId, $id)
    {
        $client = $this->findByProject($projectId, $id);
        $client->update($data);
        return $client;
    }

    /**
     * Soft delete du client (marquer comme supprimé)
     */
    public function softDelete($projectId, $id)
    {
        $client = $this->findByProject($projectId, $id);
        $client->deleted_at = now();
        $client->save();
        return $client;
    }

    /**
     * Restaurer un client supprimé
     */
    public function restore($projectId, $id)
    {
        $client = ShopClient::withTrashed()
            ->where('project_id', $projectId)
            ->findOrFail($id);

        $client->restore(); 
        return $client;
    }

    public function findByEmail(string $email): ?ShopClient
    {
        return ShopClient::where('email', $email)
                        ->whereNotNull('email')
                        ->whereNull('deleted_at')
                        ->first();
    }

    public function updateById($id, array $data)
    {
        $client = ShopClient::find($id);

        if (!$client) {
            return null;
        }

        $client->update($data);
        return $client;
    }

    public function quickAdd(array $data)
    {
        return ShopClient::create($data);
    }
}

