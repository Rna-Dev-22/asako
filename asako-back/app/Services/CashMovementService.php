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

    public function __construct(
        CashMovementRepository $cashMovementRepository, 
        CashMovementTypeService $cashMovementTypeService,
        SupplierService $supplierService,
        CashRegisterService $cashRegisterService,
        UserService $userService)
    {
        $this->cashMovementRepository = $cashMovementRepository;
        $this->cashMovementTypeService = $cashMovementTypeService;
        $this->supplierService = $supplierService;
        $this->userService = $userService;
        $this->cashRegisterService = $cashRegisterService;
    }
    
    /**
     * getCashMovementByCashRegisterId Récupère les mouvements dans une caisse
     *
     * @param  mixed $cashRegisterId
     * @return VCashMovementsLib
     */
    public function getCashMovementById($cashMovementId) : VCashMovementsLib {
        return $this->cashMovementRepository->findById($cashMovementId);
    }

    /**
     * getCashMovementByCashRegisterId Récupère les mouvements dans une caisse
     *
     * @param  mixed $cashRegisterId
     * @return LengthAwarePaginator
     */
    public function getCashMovementByCashRegisterId($cashRegisterId) : LengthAwarePaginator {
        return $this->cashMovementRepository->findByCashRegisterId($cashRegisterId);
    }
    
    /**
     * getFilteredCashMovementByProject Récupère une liste paginée et filtrer des mouvements de caisse dans un projet
     *
     * @param  mixed $filter
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function getFilteredCashMovementByProject($filter, $projectId) : LengthAwarePaginator {
        return $this->cashMovementRepository->findFilteredByProject($filter, $projectId);
    }
        
    /**
     * getCashMovementByProjectId Récupère une liste paginée des mouvements de caisse dans un projet
     *
     * @param  mixed $projectId
     * @return LengthAwarePaginator
     */
    public function getCashMovementByProjectId($projectId) : LengthAwarePaginator {
        return $this->cashMovementRepository->findByProjectId($projectId);
    }
    
    /**
     * addCashMovement Enregistre un nouveau mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $projectId
     * @return CashMovement
     */
    public function addCashMovement(array $data, int $projectId) : CashMovement {
        $data['project_id'] = $projectId;
        $cashMovementType = $this->cashMovementTypeService->getCashMovementTypeById($data['cash_movement_type_id']);
        if (strtolower($cashMovementType->name) === 'formation') {
            $data['supplier_id'] = null;
        }
        $cash = $data['quantity'] * $data['unit_price'];
        if ($cashMovementType->movement < CashMovementType::CASH_MOVEMENT_TYPE_DEFINITION) {
            $data['total_inflow'] = 0;
            $data['total_outflow'] = $cash;
        } else {
            $data['total_inflow'] = $cash;
            $data['total_outflow'] = 0;
        }
        return $this->cashMovementRepository->create($data);
    }
    
    /**
     * udpateCashMovement Met à jour un mouvement de caisse
     *
     * @param  mixed $data
     * @param  mixed $cashMovementId
     * @return void
     */
    public function updateCashMovement(array $data, int $cashMovementId) : void {
        $projectId = $data['project_id'] ?? null;
        $project = $projectId ? Project::find($projectId) : null;
        $cashMovementType = $this->cashMovementTypeService->getCashMovementTypeById($data['cash_movement_type_id']);
        if ($project && $project->project_type_id == Project::TYPE_FORMATION) {
            $data['supplier_id'] = null;
        }
        $cash = $data['quantity'] * $data['unit_price'];
        if ($cashMovementType->movement < CashMovementType::CASH_MOVEMENT_TYPE_DEFINITION) {
            $data['total_inflow'] = 0;
            $data['total_outflow'] = $cash;
        } else {
            $data['total_inflow'] = $cash;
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
    public function deleteCashMovement($cashMovementId) : void {
        $this->cashMovementRepository->delete($cashMovementId);
    }
    
    /**
     * getAllCashMovementOptionByProject Récupèpre toutes les options nécessaires à l'écriture d'un mouvement de caisse
     *
     * @param  mixed $projectId
     * @return array
     */
    public function getAllCashMovementOptionByProject(int  $projectId) : array {
        $suppliers = $this->supplierService->getAllSupplierByProject($projectId);
        $members = $this->userService->getMembersByProject($projectId);
        $cashMovementTypes = $this->cashMovementTypeService->getAllCashMovementTypeByProject($projectId);
        $cashRegisters = $this->cashRegisterService->getAllByProject($projectId);
        $data = [
            'suppliers' => $suppliers,
            'members' => $members,
            'cash_movements_types' => $cashMovementTypes,
            'cash_registers' => $cashRegisters
        ];
        return $data;
    }
}
