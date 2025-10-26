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
     * Supprimer un client
     */
    public function delete($projectId, $id)
    {
        $client = $this->findByProject($projectId, $id);
        $client->delete();
        return true;
    }
}
