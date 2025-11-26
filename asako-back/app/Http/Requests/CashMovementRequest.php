<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Project;

class CashMovementRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        $rules = [
            'member_id' => 'required',
            'cash_register_id' => 'required',
            'cash_movement_type_id' => 'required',
            'movement_date' => 'required|date|before_or_equal:today',
            'product' => 'required|string',
            'quantity' => 'required|numeric',
            'unit_price' => 'required|numeric',
            'discount_amount' => 'nullable|numeric',
            'discount_percentage' => 'nullable|numeric|max:100'
            
        ];
        $rules['supplier_id'] = 'nullable';
        $projectId = $this->route('project');
        $project = Project::find($projectId);
        if ($project && $project->project_type_id != 1) {
            $rules['supplier_id'] = 'required|exists:suppliers,id';
        }
        return $rules;
    }

    public function messages()
    {
        return [
            'member_id.required' => 'Responsable requis',
            'cash_register_id.required' => 'Caisse requis',
            'cash_movemement_type_id.required' => 'Type de mouvement requis',
            'movement_date.required' => 'Date requis',
            'movement_date.date' => 'Date requis',
            'movement_date.before_or_equal' => 'La date doit être antérieur à aujourd\'hui',
            'product.required' =>  'Produit requis',
            'product.string' =>  'Le produit ne doit pas être numerique',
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
