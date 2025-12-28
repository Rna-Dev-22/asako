<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreShopClientRequest;
use App\Http\Requests\UpdateShopClientRequest;
use App\Http\Resources\ShopClientResource;
use App\Repositories\ShopClientRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\ShopClient;
use Illuminate\Support\Facades\Validator;

class ShopClientController extends Controller
{
    protected $shopClientRepository;

    public function __construct(ShopClientRepository $shopClientRepository)
    {
        $this->shopClientRepository = $shopClientRepository;
    }

    /**
     * Afficher la liste des clients actifs 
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
     * Soft delete d’un client 
     */
    public function destroy($projectId, $id): JsonResponse
    {
        $this->shopClientRepository->softDelete($projectId, $id);
        return response()->json([
            'message' => 'Client supprimé (désactivé) avec succès.',
        ]);
    }

    /**
     * Restaurer un client supprimé 
     */
    public function restore($projectId, $id): JsonResponse
    {
        $client = $this->shopClientRepository->restore($projectId, $id);
        return response()->json([
            'message' => 'Client restauré avec succès.',
            'client' => new ShopClientResource($client),
        ]);
    }

    public function checkEmail(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|max:150',
        ]);

        $client = $this->shopClientRepository->findByEmail($validated['email']);

        return response()->json([
            'exists' => (bool) $client,
            'client' => $client,
        ]);
    }

    public function updateClientShop(Request $request, $id)
    {
        try {
            $validatedData = $request->validate([
                'nom' => 'nullable|string|max:100',
                'prenom' => 'nullable|string|max:100',
                'email' => 'nullable|email|max:150|unique:shop_clients,email,' . $id,
                'telephone' => 'nullable|string|max:50',
                'adresse' => 'nullable|string|max:255',
            ]);

            $client = $this->shopClientRepository->updateById($id, $validatedData);

            if (!$client) {
                return response()->json(['message' => 'Client introuvable'], 404);
            }

            return response()->json([
                'message' => 'Informations du client mises à jour avec succès',
                'data' => $client
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de la mise à jour : ' . $e->getMessage()], 500);
        }
    }

    public function quickAdd(Request $request, $projectId)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'nullable|string|max:100',
            'email' => 'nullable|email|max:150',
            'telephone' => 'nullable|string|max:50',
            'adresse' => 'nullable|string|max:255',
        ]);

        $validated['project_id'] = $projectId;

        $client = $this->shopClientRepository->quickAdd($validated);

        return new ShopClientResource($client);
    }
}
