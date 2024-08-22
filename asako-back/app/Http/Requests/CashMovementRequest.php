<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CashMovementRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'member_id' => 'required',
            'cash_register_id' => 'required',
            'cash_movement_type_id' => 'required',
            'movement_date' => 'required|date|before_or_equal:today',
            'product' => 'required|string',
            'supplier_id' => 'required',
            'quantity' => 'required|numeric',
            'unit_price' => 'required|numeric'
        ];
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
            'quantity.required' => 'Quantité requis', 
            'quantity.numeric' => 'La quantité doit être numérique', 
            'unit_price.required' => 'Prix Unitaire requis', 
            'unit_price.numeric' => 'Le prix unitaire doit être numérique', 
        ];
    }
}
