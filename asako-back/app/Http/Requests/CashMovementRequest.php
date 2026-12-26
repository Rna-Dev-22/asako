<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CashMovementRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        // La caisse, le type de mouvement et le responsable doivent appartenir au projet de l'URL
        $urlProjectId = $this->route('projectId');

        $rules = [
            'member_id' => [
                'required',
                Rule::exists('project_user_roles', 'user_id')->where('project_id', $urlProjectId),
            ],
            'cash_register_id' => [
                'required',
                Rule::exists('cash_registers', 'id')->where('project_id', $urlProjectId),
            ],
            'cash_movement_type_id' => [
                'required',
                Rule::exists('cash_movement_types', 'id')->where('project_id', $urlProjectId),
            ],
            'movement_date' => 'required|date|before_or_equal:today',
            'product' => 'required|string',
            'quantity' => 'required|numeric',
            'unit_price' => 'required|numeric',
            'discount_amount' => 'nullable|numeric',
            'discount_percentage' => 'nullable|numeric|max:100',

        ];
        // Fournisseur facultatif : le web et le mobile ne le proposent que pour les sorties
        // (achats), et envoient null pour les ventes. S'il est donné, il doit être un
        // fournisseur actif du projet de l'URL.
        $rules['supplier_id'] = [
            'nullable',
            Rule::exists('suppliers', 'id')->where('project_id', $urlProjectId)->whereNull('deleted_at'),
        ];

        return $rules;
    }

    public function messages()
    {
        return [
            'member_id.required' => 'Responsable requis',
            'member_id.exists' => 'Responsable invalide',
            'cash_register_id.required' => 'Caisse requis',
            'cash_register_id.exists' => 'Caisse invalide',
            'cash_movement_type_id.exists' => 'Type de mouvement invalide',
            'cash_movemement_type_id.required' => 'Type de mouvement requis',
            'movement_date.required' => 'Date requis',
            'movement_date.date' => 'Date requis',
            'movement_date.before_or_equal' => 'La date doit être antérieur à aujourd\'hui',
            'product.required' => 'Produit requis',
            'product.string' => 'Le produit ne doit pas être numerique',
            'supplier_id.required' => 'Fournisseur requis',
            'supplier_id.exists' => 'Fournisseur invalide',
            'quantity.required' => 'Quantité requis',
            'quantity.numeric' => 'La quantité doit être numérique',
            'unit_price.required' => 'Prix Unitaire requis',
            'unit_price.numeric' => 'Le prix unitaire doit être numérique',
            'discount_amount.numeric' => 'Le montant de la remise doit être numérique',
            'discount_percentage.numeric' => 'Le pourcentage de la remise doit être numérique',
            'discount_percentage.max' => 'Le pourcentage de la remise ne doit pas dépasser 100',
        ];
    }
}
