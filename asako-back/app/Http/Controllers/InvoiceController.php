<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\InvoiceRepository;
use App\Http\Resources\InvoiceResource;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use Barryvdh\DomPDF\Facade\Pdf;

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
        $invoice = $this->invoiceRepository->findById($invoiceId);

        if (!$invoice || $invoice->project_id != $projectId) {
            return response()->json(['message' => 'Facture non trouvée dans ce projet.'], 404);
        }

        $pdf = Pdf::loadView('invoices.pdf', compact('invoice'))
            ->setPaper('a4', 'portrait');

        return $pdf->download("facture-{$invoice->reference}.pdf");
    }
}
