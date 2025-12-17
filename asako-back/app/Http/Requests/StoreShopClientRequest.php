<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreShopClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; 
    }

    public function rules(): array
    {
        return [
            'project_id' => 'required|exists:projects,id',
            'nom'        => 'required|string|max:100',
            'prenom' => 'nullable|string|max:100',
            'email' => 'nullable|email|max:150|unique:shop_clients,email,NULL,id,deleted_at,NULL',
            'telephone'  => [
                'nullable',
                'string',
                'max:20',
                'regex:/^(?:0?(?:20|32|33|34|37|38)\s?\d{2}\s?\d{3}\s?\d{2})$/',
            ],
            'adresse'    => 'nullable|string|max:255',
        ];
    }
    
    public function messages(): array
    {
        return [
            'telephone.regex' => 'Le format du numéro de téléphone est invalide. Utilisez le format local de 10 chiffres (ex: 033 33 333 33 ou 020 00 000 00).',
            'email.unique' => "Cet email est déjà utilisé par un autre client.",
            'email.email'     => "Le format de l'email est invalide",
        ];
    }
}
