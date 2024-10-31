<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SupplierRequest extends FormRequest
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
            'contact'=>'',
            'contact.phone'=>'',
            'contact.facebook_username'=>'',
            'contact.facebook_link'=>'',
            'opening_time'=>'',
            'location'=>'required'
        ];
    }

    public function messages() {
        return [
            'name.required' => 'Nom du fournisseur requis',
            'location.required' => 'Lieu requis'
        ];
    }
}
