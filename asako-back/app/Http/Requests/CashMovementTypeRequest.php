<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CashMovementTypeRequest extends FormRequest
{

    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'name' => 'required|string',
            'movement' => 'required'
        ];
    }

    public function messages() 
    {
        return [
            'name.required' => 'Nom requis',
            'name.string' => 'Le nom doit être numérique',
            'movement.required' => 'Type de mouvement requis'
        ];
    }
}
