<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MemberRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'name' => 'required',
            'contact' => 'array|required',
            'roles' => 'array|required|min:1',
            'contact.mail' => '',
            'contact.phone' => 'required',
            'contact.facebook_username' => '',
            'contact.facebook_link' => ''
        ];
    }


    public function messages()
    {
        return [
            'name.required' => 'Nom requis',
            'contact.required' => 'Contact requis',
            'roles.required' => 'Poste requis',
            'roles.min' => 'Vous deviez définir un rôle',
            'contact.phone.required' => 'Téléphone requis'
        ];
    }
}
