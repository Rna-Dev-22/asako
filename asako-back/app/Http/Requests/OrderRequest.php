<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderRequest extends FormRequest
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
            'client_name' => 'required|string',
            'contact' => 'required',
            'delivery_date' => ['required', 'date_format:d/m/Y', 'after_or_equal:today'],
            'location' => 'required|string',
            'notice' => '',
            'products' => 'array|required',
            'member_id' => 'required',
            'is_paid' => '',
            'client_facebook_link' => '',
        ];
    }

    public function messages()
    {
        return [
            'client_name.required' => 'Nom du client requis',
            'client_name.string' => 'Nom invalide',
            'contact.required' => 'Contact du client requis',
            'delivery_date.required' => 'Date de livraison requis',
            'delivery_date.date_format' => 'Date Invalid',
            'delivery_date.after_or_equal' => 'Date Invalid',
            'location.required' => 'Lieu de livraison requis',
            'products.required' => 'Vous deviez définir au moins un produit',
            'member_id.required' => 'Responsable requis'
        ];
    }
}
