<?php

namespace App\Exports;

use App\Services\CashRegisterService;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

class CashRegisterExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, WithColumnWidths
{
    protected $projectId;
    protected $filter;
    protected $cashRegisterService;

    /**
     * Constructeur
     * 
     * @param int $projectId - ID du projet
     * @param array $filter - Filtres de tri (order, orderBy)
     * @param CashRegisterService $cashRegisterService - Service injecté
     */
    public function __construct($projectId, $filter = [], CashRegisterService $cashRegisterService)
    {
        $this->projectId = $projectId;
        $this->filter = $filter;
        $this->cashRegisterService = $cashRegisterService;
    }

    /**
     * Récupère les données à exporter
     * Utilise le service existant getCashRegisterFlowByProject
     */
    public function collection()
    {
        $perPage = 1000; // Grande valeur pour récupérer toutes les caisses
        
        // Récupérer les caisses avec leur flow
        $paginatedCashRegisters = $this->cashRegisterService->getCashRegisterFlowByProject(
            $this->projectId,
            $this->filter,
            $perPage
        );
        
        // Retourner la collection
        return collect($paginatedCashRegisters->items());
    }

    /**
     * Définit les en-têtes de colonnes
     */
    public function headings(): array
    {
        return [
            'Caisse',
            'Entrée Total (Ar)',
            'Sortie Total (Ar)',
            'Balance (Ar)'
        ];
    }

    /**
     * Formate chaque ligne de données
     * Les champs correspondent à VCashRegistersFlowLib
     */
    public function map($cashRegister): array
    {
        return [
            $cashRegister->name ?? 'Non renseigné',
            number_format($cashRegister->total_inflow ?? 0, 0, ',', ' '),
            number_format($cashRegister->total_outflow ?? 0, 0, ',', ' '),
            number_format($cashRegister->total_profit ?? 0, 0, ',', ' ')
        ];
    }

    /**
     * Applique des styles à la première ligne (en-têtes)
     */
    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'E2E8F0']
                ],
                'borders' => [
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN
                    ]
                ]
            ]
        ];
    }

    /**
     * Nom de l'onglet Excel
     */
    public function title(): string
    {
        return 'Caisses';
    }

    /**
     * Définit la largeur des colonnes
     */
    public function columnWidths(): array
    {
        return [
            'A' => 15,  // Caisse
            'B' => 20,  // Entrée Total
            'C' => 20,  // Sortie Total
            'D' => 20,  // Balance
        ];
    }
}