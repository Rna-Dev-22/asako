<?php

namespace App\Services;

use App\Models\CashMovement;
use App\Models\CashMovementType;
use App\Models\VCashMovementsLib;
use App\Models\Project;
use App\Repositories\CashMovementRepository;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class CashMovementService
{
    protected $cashMovementRepository;
    protected $cashMovementTypeService;
    protected $supplierService;
    protected $userService;
    protected $cashRegisterService;
    private const CURRENCY_DECIMALS = 2;

    public function __construct(
        CashMovementRepository $cashMovementRepository,
        CashMovementTypeService $cashMovementTypeService,
        SupplierService $supplierService,
        CashRegisterService $cashRegisterService,
        UserService $userService
    ) {
        $this->cashMovementRepository = $cashMovementRepository;
        $this->cashMovementTypeService = $cashMovementTypeService;
        $this->supplierService = $supplierService;
        $this->userService = $userService;
        $this->cashRegisterService = $cashRegisterService;
    }

    public function getAllProductsByProject($projectId)
    {
        return $this->cashMovementRepository->findAllProductsByProject($projectId);
    }

    /**
     * getCashMovementByCashRegisterId Récupère les mouvements dans une caisse
     *
     * @param  mixed $cashRegisterId
     * @return VCashMovementsLib
     */
    public function getCashMovementById($cashMovementId): VCashMovementsLib
    {
        return $this->cashMovementRepository->findById($cashMovementId);
    }

    /**
     * getCashMovementByCashRegisterId Récupère les mouvements dans une caisse
     *
     * @param  mixed $cashRegisterId
     * @return LengthAwarePaginator
     */
    public function getCashMovementByCashRegisterId($cashRegisterId): LengthAwarePaginator
    {
        return $this->cashMovementRepository->findByCashRegisterId($cashRegisterId);
    }

    /**
     * getFilteredCashMovementByProject Récupère une liste paginée et filtrer des mouvements de caisse dans un projet
     *
     * @param  mixed $filter
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function getFilteredCashMovementByProject($filter, $projectId): LengthAwarePaginator
    {
        return $this->cashMovementRepository->findFilteredByProject($filter, $projectId);
    }

    /**
     * getCashMovementByProjectId Récupère une liste paginée des mouvements de caisse dans un projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function getCashMovementByProjectId($projectId): LengthAwarePaginator
    {
        return $this->cashMovementRepository->findByProjectId($projectId);
    }

    /**
     * addCashMovement Enregistre un nouveau mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return CashMovement
     */

    public function addCashMovement(array $data, int $projectId): CashMovement
    {
        $data['project_id'] = $projectId;
        $data['quantity']      = (int)($data['quantity'] ?? 1);
        $data['unit_price']    = (float)($data['unit_price'] ?? 0);
        $data['movement_date'] = $data['movement_date'] ?? now()->toDateString();
        $data['product']       = $data['product'] ?? null;
        $data['discount_amount']     = (float)($data['discount_amount'] ?? 0);
        $data['discount_percentage'] = (float)($data['discount_percentage'] ?? 0);

        $cashMovementType = $this->cashMovementTypeService->getCashMovementTypeById($data['cash_movement_type_id']);

        if (strtolower($cashMovementType->name) === 'formation') {
            $data['supplier_id'] = null;
        }

        $grossCash = $data['quantity'] * $data['unit_price'];

        $discountByPercentage = ($grossCash * $data['discount_percentage']) / 100;
        $totalDiscount = $data['discount_amount'] + $discountByPercentage;

        $netCash = max(0, $grossCash - $totalDiscount);

        $cashToRecord = round($netCash, self::CURRENCY_DECIMALS);

        unset($data['total_inflow'], $data['total_outflow']);

        if ($cashMovementType->movement < CashMovementType::CASH_MOVEMENT_TYPE_DEFINITION) {
            $data['total_inflow']  = 0;
            $data['total_outflow'] = $cashToRecord;
        } else {
            $data['total_inflow']  = $cashToRecord;
            $data['total_outflow'] = 0;
        }

        $movement = $this->cashMovementRepository->create($data);

        return $movement; // => $movement->id sera disponible au controller
    }
    public function updateCashMovement(array $data, int $cashMovementId): void
    {

        $data['quantity']      = (int)($data['quantity'] ?? 1);
        $data['unit_price']    = (float)($data['unit_price'] ?? 0);
        $data['movement_date'] = $data['movement_date'] ?? now()->toDateString();
        $data['product']       = $data['product'] ?? null;
        $data['discount_amount']     = (float)($data['discount_amount'] ?? 0);
        $data['discount_percentage'] = (float)($data['discount_percentage'] ?? 0);

        $projectId = $data['project_id'] ?? null;
        $project   = $projectId ? Project::find($projectId) : null;
        $cashMovementType = $this->cashMovementTypeService->getCashMovementTypeById($data['cash_movement_type_id']);
        if ($project && $project->project_type_id == Project::TYPE_FORMATION) {
            $data['supplier_id'] = null;
        }
        $grossCash = $data['quantity'] * $data['unit_price'];

        $discountByPercentage = ($grossCash * $data['discount_percentage']) / 100;
        $totalDiscount = $data['discount_amount'] + $discountByPercentage;

        $netCash = max(0, $grossCash - $totalDiscount);

        $cashToRecord = round($netCash, self::CURRENCY_DECIMALS);

        unset($data['total_inflow'], $data['total_outflow']);

        if ($cashMovementType->movement < CashMovementType::CASH_MOVEMENT_TYPE_DEFINITION) {
            $data['total_inflow'] = 0;
            $data['total_outflow'] = $cashToRecord;
        } else {
            $data['total_inflow'] = $cashToRecord;
            $data['total_outflow'] = 0;
        }
        $this->cashMovementRepository->update($data, $cashMovementId);
    }

    /**
     * deleteCashMovement Supprimer un mouvement de caisse
     *
     * @param  mixed $cashMovementId
     * @return void
     */
    public function deleteCashMovement($cashMovementId): void
    {
        $this->cashMovementRepository->delete($cashMovementId);
    }

    /**
     * Récupère toutes les options nécessaires à l'écriture d'un mouvement de caisse.
     * @param int $projectId
     * @return array
     *
     */
    public function getAllCashMovementOptionByProject(int  $projectId): array
    {
        $project = Project::find($projectId);
        $suppliers = $this->supplierService->getAllSupplierByProject($projectId);
        $allMembers = $this->userService->getMembersByProject($projectId);
        $cashMovementTypes = $this->cashMovementTypeService->getAllCashMovementTypeByProject($projectId);
        $cashRegisters = $this->cashRegisterService->getAllByProject($projectId);

        $filteredMembers = $allMembers;

        if ($project && $project->allowed_cash_movement_profiles && count($project->allowed_cash_movement_profiles) > 0) {
            $filteredMembers = $allMembers->filter(function ($member) use ($project) {
                return in_array($member->profil_id, $project->allowed_cash_movement_profiles);
            });

            $filteredMembers = $filteredMembers->values();
        }

        $data = [
            'suppliers' => $suppliers,
            'members' => $filteredMembers,
            'cash_movements_types' => $cashMovementTypes,
            'cash_registers' => $cashRegisters
        ];
        return $data;
    }
    /**
     * Récupère tous les mouvements filtrés (sans pagination) pour l'export
     * @param array $filter
     * @param int $projectId
     * @return Collection
     */
    public function getAllFilteredCashMovementByProject(array $filter, int $projectId): Collection
    {
        return $this->cashMovementRepository->findAllFilteredByProject($filter, $projectId);
    }
}
