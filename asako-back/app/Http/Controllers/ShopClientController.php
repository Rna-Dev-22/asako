<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreShopClientRequest;
use App\Http\Requests\UpdateShopClientRequest;
use App\Http\Resources\ShopClientResource;
use App\Repositories\ShopClientRepository;

class ShopClientController extends Controller
{
    protected $shopClientRepository;

    public function __construct(ShopClientRepository $shopClientRepository)
    {
        $this->shopClientRepository = $shopClientRepository;
    }

    /**
     * Afficher la liste des clients
     */
    public function index($projectId)
    {
        $clients = $this->shopClientRepository->getAllByProject($projectId);
        return ShopClientResource::collection($clients);
    }

    /**
     * Ajouter un nouveau client
     */
    public function store(StoreShopClientRequest $request)
    {
        $client = $this->shopClientRepository->create($request->validated());
        return new ShopClientResource($client);
    }

    /**
     * Afficher un client spécifique
     */
    public function show($projectId, $id)
    {
        $client = $this->shopClientRepository->findByProject($projectId, $id);
        return new ShopClientResource($client);
    }

    /**
     * Mettre à jour un client
     */
    public function update(UpdateShopClientRequest $request, $projectId, $id)
    {
        $client = $this->shopClientRepository->update($request->validated(), $projectId, $id);
        return new ShopClientResource($client);
    }

    /**
     * Supprimer un client
     */
    public function destroy($projectId, $id)
    {
        $this->shopClientRepository->delete($projectId, $id);
        return response()->json(['message' => 'Client supprimé avec succès.']);
    }
}
