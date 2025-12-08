<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSupplierProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        return [
            'description' => 'nullable|string',
            'notices' => 'nullable|array',
            'unit_price' => 'required|numeric|min:0',
            'wholesale_price' => 'nullable|numeric|min:0',
            'wholesale_min_qty' => 'nullable|integer|min:0'
        ];
    }

    public function messages() {
        return [
            'unit_price.required' => 'Le prix est requis',
            'wholesale_price.numeric' => 'Le prix de gros doit être un nombre',
            'wholesale_min_qty.integer' => 'La quantité minimale doit être un nombre entier'
        ];
    }

}
