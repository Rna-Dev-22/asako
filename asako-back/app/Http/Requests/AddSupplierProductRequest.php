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
            'name' => 'required',
            'description' => 'nullable|string',
            'notices' => 'nullable|array',
            'unit_price' => 'required|numeric|min:0',
            'wholesale_price' => 'nullable|numeric|min:0',
            'wholesale_min_qty' => 'nullable|integer|min:0',
            'supplier_id' => 'required',
            'project_id' => 'required'
        ];
    }

    public function messages()
    {
        return [
            'name.required' => "Le produit est requis",
            'unit_price.required' => "Le prix est requis",
            'unit_price.numeric' => "Le prix doit être un nombre",
            'unit_price.min' => "Le prix doit être supérieur ou égal à 0",
            'wholesale_price.numeric' => "Le prix de gros doit être un nombre",
            'wholesale_price.min' => "Le prix de gros doit être supérieur ou égal à 0",
            'wholesale_min_qty.integer' => "La quantité minimale doit être un nombre entier",
            'wholesale_min_qty.min' => "La quantité minimale doit être supérieure ou égale à 0",
            'supplier_id.required' => "Le Fournisseur est requis",
            'project_id.required' => "Le Projet est requis",
        ];
    }
}