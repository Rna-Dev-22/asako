<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\InvoiceRepository;
use App\Http\Resources\InvoiceResource;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Log;

class InvoiceController extends Controller
{
    protected $invoiceRepository;

    public function __construct(InvoiceRepository $invoiceRepository)
    {
        $this->invoiceRepository = $invoiceRepository;
    }

    public function index($projectId)
    {
        $invoices = $this->invoiceRepository->getAllByProject($projectId, 15);
        return InvoiceResource::collection($invoices);
    }

    public function show($projectId, $invoiceId)
    {
        $invoice = $this->invoiceRepository->findById($invoiceId);

        if (!$invoice || $invoice->project_id != $projectId) {
            return response()->json(['message' => 'Facture non trouvée dans ce projet.'], 404);
        }

        return new InvoiceResource($invoice);
    }

    public function store(StoreInvoiceRequest $request, $projectId)
    {
        $data = $request->validated();
        $data['reference'] = $this->invoiceRepository->generateReference($projectId);
        $data['project_id'] = $projectId;
        $data['paid_amount'] = $data['paid_amount'] ?? 0;

        $invoice = $this->invoiceRepository->create($data);

        return (new InvoiceResource($invoice))->response()->setStatusCode(201);
    }

    public function update(UpdateInvoiceRequest $request, $projectId, $invoiceId)
    {
        $invoice = $this->invoiceRepository->findById($invoiceId);

        if (!$invoice || $invoice->project_id != $projectId) {
            return response()->json(['message' => 'Facture non trouvée dans ce projet.'], 404);
        }

        $data = $request->validated();
        $updatedInvoice = $this->invoiceRepository->update($invoiceId, $data);

        return new InvoiceResource($updatedInvoice);
    }

    public function destroy($projectId, $invoiceId)
    {
        $invoice = $this->invoiceRepository->findById($invoiceId);

        if (!$invoice || $invoice->project_id != $projectId) {
            return response()->json(['message' => 'Facture non trouvée dans ce projet.'], 404);
        }

        $this->invoiceRepository->delete($invoiceId);

        return response()->json(['message' => 'Facture supprimée avec succès']);
    }

public function downloadPDF($projectId, $invoiceId)
{
    try {
        $invoice = $this->invoiceRepository->findById($invoiceId);

        if (!$invoice || $invoice->project_id != $projectId) {
            return response()->json(['message' => 'Facture non trouvée dans ce projet.'], 404);
        }

        // Charger explicitement la relation project
        $invoice->load('project');

        // Construire le nom du fichier
        $projectName = $invoice->project->name ?? 'Projet';
        $clientName = $invoice->client_name ?? 'Client';
        $reference = $invoice->reference ?? 'REF';
        
        // Nettoyer les noms
        $projectName = $this->sanitizeFilename($projectName);
        $clientName = $this->sanitizeFilename($clientName);
        $reference = $this->sanitizeFilename($reference);
        
        $filename = "Facture-{$projectName}-{$clientName}-{$reference}.pdf";

        // Générer le PDF en output
        $pdf = Pdf::loadView('invoices.pdf', compact('invoice'))
            ->setPaper('a4', 'portrait')
            ->output();

        return response($pdf, 200)
            ->header('Content-Type', 'application/pdf')
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
            ->header('Content-Length', strlen($pdf));

    } catch (\Exception $e) {
        return response()->json([
            'error' => $e->getMessage(),
            'line' => $e->getLine(),
            'file' => $e->getFile()
        ], 500);
    }
}

private function sanitizeFilename($string)
{
    // Remplacer les caractères spéciaux et espaces par des tirets
    $string = preg_replace('/[^A-Za-z0-9\-_]/', '-', $string);
    // Éviter les tirets multiples
    $string = preg_replace('/-+/', '-', $string);
    // Supprimer les tirets au début et à la fin
    return trim($string, '-');
}
}
