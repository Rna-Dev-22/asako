<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreShopClientRequest;
use App\Http\Requests\UpdateShopClientRequest;
use App\Http\Resources\ShopClientResource;
use App\Models\ShopClient;

class ShopClientController extends Controller
{
    /**
     * Afficher la liste des clients (index)
     */
    public function index($projectId)
    {
    $clients = ShopClient::where('project_id', $projectId)->get();
    return ShopClientResource::collection($clients);
    }


    /**
     * Ajouter un nouveau client (store).
     */
    public function store(StoreShopClientRequest $request)
    {
        $client = ShopClient::create($request->validated());
        return new ShopClientResource($client);
    }

    /**
     * Afficher un client spécifique (show)
     */
    public function show($projectId, $id)
    {
    $client = ShopClient::where('project_id', $projectId)->findOrFail($id);
    return new ShopClientResource($client);
    }

    /**
     * Mettre à jour un client (update)
     */
    public function update(UpdateShopClientRequest $request, $projectId, $id)
    {
    $client = ShopClient::where('project_id', $projectId)->findOrFail($id);

    $client->update($request->validated());

    return new ShopClientResource($client);
    }


    /**
     * Supprimer un client (destroy)
     */
    public function destroy($projectId, $id)
    {
    $client = ShopClient::where('project_id', $projectId)->findOrFail($id);
    $client->delete();
    return response()->json(['message' => 'Client supprimé avec succès.']);
    }
}
