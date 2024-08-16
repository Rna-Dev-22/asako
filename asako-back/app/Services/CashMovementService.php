<?php

namespace App\Services;

use App\Models\CashMovement;
use App\Repositories\CashMovementRepository;
use Illuminate\Database\Eloquent\Collection;

class CashMovementService
{
    protected $cashMovementRepository;
    protected $cashMovementTypeService;
    protected $supplierService;
    protected $memberService;
    protected $cashRegisterService;

    public function __construct(
        CashMovementRepository $cashMovementRepository, 
        CashMovementTypeService $cashMovementTypeService,
        SupplierService $supplierService,
        CashRegisterService $cashRegisterService,
        MemberService $memberService)
    {
        $this->cashMovementRepository = $cashMovementRepository;
        $this->cashMovementTypeService = $cashMovementTypeService;
        $this->supplierService = $supplierService;
        $this->memberService = $memberService;
        $this->cashRegisterService = $cashRegisterService;
    }
    
    public function getCashMovementByProjectId($projectId) : Collection {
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
        $cash = $data['quantity'] * $data['unit_price'];
        if ($cashMovementType->movement === 1) {
            $data['total_inflow'] = $cash;
            $data['total_outflow'] = 0;
        } else {
            $data['total_inflow'] = 0;
            $data['total_outflow'] = $cash;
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
        $cashMovementType = $this->cashMovementTypeService->getCashMovementTypeById($data['cash_movement_type_id']);
        $cash = $data['quantity'] * $data['unit_price'];
        if ($cashMovementType->movement === 1) {
            $data['total_inflow'] = $cash;
            $data['total_outflow'] = 0;
        } else {
            $data['total_inflow'] = 0;
            $data['total_outflow'] = $cash;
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
        $members = $this->memberService->getMembersByProject($projectId);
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
