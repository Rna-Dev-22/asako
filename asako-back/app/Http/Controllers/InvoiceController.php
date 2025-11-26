<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\InvoiceRepository;
use App\Services\InvoiceService;
use App\Http\Resources\InvoiceResource;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use Barryvdh\DomPDF\Facade\Pdf;

class InvoiceController extends Controller
{
    protected $invoiceRepository;
    protected $invoiceService;

    public function __construct(
        InvoiceRepository $invoiceRepository,
        InvoiceService $invoiceService
    ) {
        $this->invoiceRepository = $invoiceRepository;
        $this->invoiceService = $invoiceService;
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

            // Utiliser le service pour générer le nom du fichier
            $filename = $this->invoiceService->generatePdfFilename($invoice);

            // Générer le PDF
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
}