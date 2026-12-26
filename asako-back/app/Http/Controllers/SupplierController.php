<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddSupplierProductRequest;
use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\SupplierRequest;
use App\Http\Requests\UpdateNoticeRequest;
use App\Http\Requests\UpdateSupplierProductRequest;
use App\Models\ProjectUserRole;
use App\Models\Supplier;
use App\Services\SupplierService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends ConnectedController
{
    protected $supplierService;

    public function __construct(SupplierService $supplierService)
    {
        $this->supplierService = $supplierService;
    }

    /**
     * deleteSupplierProduct Enlève le produit désigné des produits vendus par le fournisseur
     *
     * @param  mixed  $supplierId
     * @param  mixed  $productId
     */
    public function deleteSupplierProduct(int $supplierId, int $productId): JsonResponse
    {
        if ($denied = $this->denyUnlessSupplierMember($supplierId)) {
            return $denied;
        }
        try {
            $this->supplierService->deleteSupplierProduct($supplierId, $productId);

            return response()->json();
        } catch (Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * updateSupplierProduct Met à jour les informations d'un produit d'un fournisseur
     *
     * @param  mixed  $request
     */
    public function updateSupplierProduct(UpdateSupplierProductRequest $request, int $supplierId, int $productId): JsonResponse
    {
        if ($denied = $this->denyUnlessSupplierMember($supplierId)) {
            return $denied;
        }
        $data = $request->validated();
        try {
            $this->supplierService->updateSupplierProduct($data, $supplierId, $productId);

            return response()->json();
        } catch (Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * updateNotices Met à jour les avis sur un produit
     *
     * @param  mixed  $request
     */
    public function updateNotices(UpdateNoticeRequest $request, int $supplierId, int $productId): JsonResponse
    {
        if ($denied = $this->denyUnlessSupplierMember($supplierId)) {
            return $denied;
        }
        $data = $request->validated();
        try {
            $this->supplierService->updateNotices($data, $supplierId, $productId);

            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * validateSupplierInformation API pour valider les informations du fournisseur
     *
     * @param  mixed  $request
     */
    public function validateSupplierInformation(SupplierRequest $request): JsonResponse
    {
        return response()->json();
    }

    /**
     * addSupplierProduct API pour ajouter un produit à un fournisseur
     */
    public function addSupplierProduct(AddSupplierProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        // Le produit est créé dans project_id : ce doit être le projet du fournisseur
        if ($denied = $this->denyUnlessSupplierMember((int) $data['supplier_id'], (int) $data['project_id'])) {
            return $denied;
        }
        try {
            $this->supplierService->addSupplierProduct($data);

            return response()->json([], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Données Invalide',
                'errors' => $e->validator,
            ], 500);
        }
    }

    /**
     * updateSupplier API pour mettre à jour un fournisseur
     *
     * @param  mixed  $request
     * @param  mixed  $id
     */
    public function updateSupplier(SupplierRequest $request, int $id): JsonResponse
    {
        if ($denied = $this->denyUnlessSupplierMember($id)) {
            return $denied;
        }
        try {
            $data = $request->validated();
            $this->supplierService->updateSupplier($data, $id);

            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * API pour la création d'un nouveau fournisseur
     */
    public function createSupplier(StoreSupplierRequest $request): JsonResponse
    {
        $data = $request->validated();
        if (! ProjectUserRole::isMember((int) auth('api')->id(), (int) $data['project_id'])) {
            return $this->forbidden();
        }
        try {
            $data = $this->supplierService->createSupplier($data);

            return response()->json($data, 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Données invalide',
                'errors' => $e->validator,
            ], 500);
        }
    }

    /**
     * getSupplierByProducts Récupère tous les fournisseurs vendant un produit en particulier
     *
     * @param  mixed  $request
     */
    public function getSupplierByProducts(Request $request): JsonResponse
    {
        $data['products'] = json_decode($request->input('products'), true);
        $data['project_id'] = $request->input('project_id');
        $data['search'] = $request->input('search', '');
        if (! ProjectUserRole::isMember((int) auth('api')->id(), (int) $data['project_id'])) {
            return $this->forbidden();
        }
        try {
            $suppliers = $this->supplierService->getSupplierByProducts($data);

            return response()->json($suppliers);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * getSupplierByID API pour récupérer les informations du fournisseurs par son identifiant
     */
    public function getSupplierByID(int $id): JsonResponse
    {
        if ($denied = $this->denyUnlessSupplierMember($id)) {
            return $denied;
        }
        try {
            $supplier = $this->supplierService->getSupplierByID($id);

            return response()->json($supplier);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * Refuse l'accès si le fournisseur n'existe pas (404) ou si l'utilisateur n'est pas membre de son projet (403).
     * Avec $expectedProjectId, refuse aussi si le fournisseur n'appartient pas à ce projet.
     */
    private function denyUnlessSupplierMember(int $supplierId, ?int $expectedProjectId = null): ?JsonResponse
    {
        $projectId = Supplier::whereKey($supplierId)->value('project_id');
        if ($projectId === null) {
            return response()->json(['message' => 'Fournisseur introuvable.'], 404);
        }
        if (($expectedProjectId !== null && (int) $projectId !== $expectedProjectId)
            || ! ProjectUserRole::isMember((int) auth('api')->id(), (int) $projectId)) {
            return $this->forbidden();
        }

        return null;
    }

    private function forbidden(): JsonResponse
    {
        return response()->json(['message' => 'Accès refusé à ce projet.'], 403);
    }
}
