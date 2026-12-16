<?php

namespace App\Exports;

use App\Services\CashMovementService;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class CashMovementExport implements FromCollection, WithColumnWidths, WithHeadings, WithMapping, WithStyles, WithTitle
{
    protected $projectId;

    protected $filters;

    protected $cashMovementService;

    /**
     * Constructeur
     *
     * @param  int  $projectId  - ID du projet
     * @param  array  $filters  - Filtres de recherche
     * @param  CashMovementService  $cashMovementService  - Service injecté
     */
    public function __construct($projectId, $filters, CashMovementService $cashMovementService)
    {
        $this->projectId = $projectId;
        $this->filters = $filters;
        $this->cashMovementService = $cashMovementService;
    }

    /**
     * Récupère les données à exporter
     */
    public function collection()
    {
        // Récupérer TOUS les mouvements filtrés (sans pagination)
        return $this->cashMovementService->getAllFilteredCashMovementByProject(
            $this->filters,
            $this->projectId
        );
    }

    /**
     * Définit les en-têtes de colonnes
     */
    public function headings(): array
    {
        return [
            'Date',
            'Responsable',
            'Caisse',
            'Type',
            'Produit',
            'Fournisseur',
            'Quantité',
            'Prix Unitaire (Ar)',
            'Entrée Total (Ar)',
            'Sortie Total (Ar)',
        ];
    }

    /**
     * Formate chaque ligne de données
     * Les champs correspondent à VCashMovementsLib
     */
    public function map($movement): array
    {
        return [
            \Carbon\Carbon::parse($movement->movement_date)->format('d/m/Y'),
            $movement->member_first_name ?? 'Non renseigné',
            $movement->cash_register_name ?? 'Non renseigné',
            $movement->cash_movement_type_name ?? 'Non renseigné',
            $movement->product ?? 'Non renseigné',
            $movement->supplier_name ?? 'Non renseigné',
            $movement->quantity ?? 0,
            number_format($movement->unit_price ?? 0, 0, ',', ' '),
            number_format($movement->total_inflow ?? 0, 0, ',', ' '),
            number_format($movement->total_outflow ?? 0, 0, ',', ' '),
        ];
    }

    /**
     * Applique des styles à la première ligne (en-têtes)
     */
    public function styles(Worksheet $sheet)
    {
        // Style des en-têtes
        $sheet->getStyle('A1:J1')->applyFromArray([
            'font' => ['bold' => true, 'size' => 12],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'E2E8F0'],
            ],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                ],
            ],
            'alignment' => [
                'horizontal' => \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER,
                'vertical' => \PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER,
            ],
        ]);

        // Centrer les colonnes numériques (Quantité, Prix, Entrée, Sortie)
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle('G2:J'.$lastRow)->applyFromArray([
            'alignment' => [
                'horizontal' => \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_RIGHT,
            ],
        ]);

        return [];
    }

    /**
     * Nom de l'onglet Excel
     */
    public function title(): string
    {
        return 'Mouvements de Caisse';
    }

    /**
     * Définit la largeur des colonnes
     */
    public function columnWidths(): array
    {
        return [
            'A' => 15,  // Date
            'B' => 25,  // Responsable
            'C' => 20,  // Caisse
            'D' => 25,  // Type
            'E' => 30,  // Produit
            'F' => 20,  // Fournisseur
            'G' => 10,  // Quantité
            'H' => 15,  // Prix Unitaire
            'I' => 15,  // Entrée Total
            'J' => 15,  // Sortie Total
        ];
    }
}
