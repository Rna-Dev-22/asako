<?php

namespace App\Services;

class InvoiceService
{
    /**
     * Nettoie une chaîne pour l'utiliser dans un nom de fichier
     * 
     * @param string $string
     * @return string
     */
    public function sanitizeFilename(string $string): string
    {
        // Remplacer les caractères spéciaux et espaces par des tirets
        $string = preg_replace('/[^A-Za-z0-9\-_]/', '-', $string);
        // Éviter les tirets multiples
        $string = preg_replace('/-+/', '-', $string);
        // Supprimer les tirets au début et à la fin
        return trim($string, '-');
    }

    /**
     * Génère le nom du fichier PDF pour une facture
     * 
     * @param object $invoice
     * @return string
     */
    public function generatePdfFilename($invoice): string
    {
        $projectName = $invoice->project->name ?? 'Projet';
        $clientName = $invoice->client_name ?? 'Client';
        $reference = $invoice->reference ?? 'REF';
        
        $projectName = $this->sanitizeFilename($projectName);
        $clientName = $this->sanitizeFilename($clientName);
        $reference = $this->sanitizeFilename($reference);
        
        return "Facture-{$projectName}-{$clientName}-{$reference}.pdf";
    }
}