<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderAnOfferRequest extends FormRequest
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
            'first_name' => 'required',
            'last_name' => 'required',
            'mail' => 'required|email',
            'adress' => 'required',
            'phone' => 'required'
        ];
    }

    public function messages()
    {
        return [
            'first_name.required' => 'Nom requis',
            'last_name.required' => 'Prénom requis',
            'mail.required' => 'Email requis',
            'mail.email' => 'Email invalide',
            'phone.required' => 'Téléphone requis',
            'adress.required' => 'Adresse requis'
        ];
    }
}
