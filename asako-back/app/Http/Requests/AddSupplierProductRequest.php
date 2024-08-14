<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddSupplierProductRequest extends FormRequest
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
            'name'=>'required',
            'description'=>'',
            'notices'=>'',
            'unit_price' => 'required|numeric|min:0',
            'supplier_id'=>'required',
            'project_id'=>'required'
        ];
    }


    public function messages()
    {
        return [
            'name.required' => "Le produit est requis",
            'unit_price.required' => "Le prix est requis",
            'supplier_id.required' => "Le Fournisseur est requis",
            'project_id.required' => "Le Projet est requis",
        ];
    }
}
