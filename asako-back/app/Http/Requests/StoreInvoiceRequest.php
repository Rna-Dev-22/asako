<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date' => 'required|date',
            'client_name' => 'required|string|max:255',
            'client_phone' => 'nullable|string|max:20', 
            'client_id'   => 'nullable|exists:shop_clients,id',
            'paid_amount' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.designation' => 'required|string|max:255',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.quantity' => 'required|integer|min:1',
            'signatory_name' => 'nullable|string|max:255',
            'signatory_position' => 'nullable|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'date.required' => 'La date de la facture est obligatoire.',
            'total_amount.required' => 'Le montant total est obligatoire.',
            'total_amount.numeric' => 'Le montant total doit être un nombre.',
            'total_amount.min' => 'Le montant total doit être positif.',
            'paid_amount.numeric' => 'Le montant payé doit être un nombre.',
            'paid_amount.min' => 'Le montant payé doit être positif.',

            'items.required' => 'Vous devez ajouter au moins un item.',
            'items.array' => 'Les items doivent être envoyés sous forme de tableau.',
            'items.*.designation.required' => 'La désignation de l\'item est obligatoire.',
            'items.*.unit_price.required' => 'Le prix unitaire est obligatoire.',
            'items.*.unit_price.numeric' => 'Le prix unitaire doit être un nombre.',
            'items.*.quantity.required' => 'La quantité est obligatoire.',
            'items.*.quantity.integer' => 'La quantité doit être un nombre entier.',
            'items.*.quantity.min' => 'La quantité doit être au moins 1.',
            'signatory_name.string' => 'Le nom du signataire doit être une chaîne de caractères.',
            'signatory_name.max' => 'Le nom du signataire ne doit pas dépasser 255 caractères.',
            'signatory_position.string' => 'Le poste du signataire doit être une chaîne de caractères.',
            'signatory_position.max' => 'Le poste du signataire ne doit pas dépasser 255 caractères.',
        ];
    }
}
