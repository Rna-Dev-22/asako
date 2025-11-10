<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInvoiceRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'date' => 'sometimes|date',
            'client_name' => 'nullable|string|max:100',
            'total_amount' => 'sometimes|numeric|min:0',
            'paid_amount' => 'sometimes|numeric|min:0',
            'notes' => 'nullable|string',
        ];
    }

    public function messages()
    {
        return [
            'date.date' => 'La date doit être une date valide.',
            'total_amount.numeric' => 'Le montant total doit être un nombre.',
            'total_amount.min' => 'Le montant total doit être positif.',
            'paid_amount.numeric' => 'Le montant payé doit être un nombre.',
            'paid_amount.min' => 'Le montant payé doit être positif.',
        ];
    }
}