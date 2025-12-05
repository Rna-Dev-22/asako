<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\CashMovementService;
use App\Services\CashRegisterService;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\CashMovementExport;
use App\Exports\CashRegisterExport;

class CashMovementExportController extends Controller
{
    protected $cashMovementService;
    protected $cashRegisterService;

    public function __construct(
        CashMovementService $cashMovementService,
        CashRegisterService $cashRegisterService
    ) {
        $this->cashMovementService = $cashMovementService;
        $this->cashRegisterService = $cashRegisterService;
    }

    /**
     * Export des mouvements de caisse en PDF
     */
    public function exportMovementsPdf(Request $request, $projectId)
    {
        // Récupérer les filtres depuis la requête
        $filters = $request->only([
            'start_date', 
            'end_date', 
            'cash_register_id', 
            'member_id', 
            'cash_movement_type_id',
            'supplier_id',
            'product'
        ]);
        
        // Récupérer les mouvements filtrés (paginated)
        $movementsPaginated = $this->cashMovementService->getFilteredCashMovementByProject($filters, $projectId);
        
        // Récupérer les données du dashboard (total inflow, outflow, profit)
        $dashboardData = $this->cashRegisterService->getProjectTotalFlowById($projectId);
        
        $dashboard = [
            'total_inflow' => $dashboardData->total_inflow ?? 0,
            'total_outflow' => $dashboardData->total_outflow ?? 0,
            'total_profit' => $dashboardData->total_profit ?? 0,
        ];
        
        // Générer le PDF avec la vue Blade
        $pdf = Pdf::loadView('exports.cash-movements-pdf', [
            'movements' => $movementsPaginated->items(), // Récupérer les items de la pagination
            'dashboard' => $dashboard,
            'projectId' => $projectId,
            'filters' => $filters
        ]);
        
        return $pdf->download('mouvements-caisse-' . date('Y-m-d') . '.pdf');
    }

    /**
     * Export des mouvements de caisse en Excel
     */
    public function exportMovementsExcel(Request $request, $projectId)
    {
        $filters = $request->only([
            'start_date', 
            'end_date', 
            'cash_register_id', 
            'member_id', 
            'cash_movement_type_id',
            'supplier_id',
            'product'
        ]);
        
        return Excel::download(
            new CashMovementExport($projectId, $filters, $this->cashMovementService),
            'mouvements-caisse-' . date('Y-m-d') . '.xlsx'
        );
    }

    /**
     * Export des caisses en PDF
     */
    public function exportRegistersPdf(Request $request, $projectId)
    {
        // Récupérer les filtres de tri
        $filter = [
            'order' => $request->input('order', 'asc'),
            'orderBy' => $request->input('orderBy', 'name')
        ];
        
        $perPage = 1000; // Grande valeur pour tout récupérer
        
        // Récupérer les caisses avec leur flow
        $cashRegistersPaginated = $this->cashRegisterService->getCashRegisterFlowByProject($projectId, $filter, $perPage);
        
        // Récupérer le dashboard
        $dashboardData = $this->cashRegisterService->getProjectTotalFlowById($projectId);
        
        $dashboard = [
            'total_inflow' => $dashboardData->total_inflow ?? 0,
            'total_outflow' => $dashboardData->total_outflow ?? 0,
            'total_profit' => $dashboardData->total_profit ?? 0,
        ];
        
        $pdf = Pdf::loadView('exports.cash-registers-pdf', [
            'cashRegisters' => $cashRegistersPaginated->items(),
            'dashboard' => $dashboard,
            'projectId' => $projectId
        ]);
        
        return $pdf->download('caisses-' . date('Y-m-d') . '.pdf');
    }

    /**
     * Export des caisses en Excel
     */
    public function exportRegistersExcel(Request $request, $projectId)
    {
        $filter = [
            'order' => $request->input('order', 'asc'),
            'orderBy' => $request->input('orderBy', 'name')
        ];
        
        return Excel::download(
            new CashRegisterExport($projectId, $filter, $this->cashRegisterService),
            'caisses-' . date('Y-m-d') . '.xlsx'
        );
    }
}