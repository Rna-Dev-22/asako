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
            'first_name' => 'required',
            'last_name' => 'required',
            'contact' => 'array|required',
            'roles' => 'array|required|min:1',
            'mail' => 'required|email',
            'contact.phone' => 'required',
            'contact.facebook_username' => '',
            'contact.facebook_link' => '',
            'profil_id' => 'required',
            'start_date' => 'sometimes|nullable|date',
            'is_phone_whatsapp' => 'sometimes|boolean',

            // 'start_date' => 'sometimes|nullable|date',

        ];
    }

    public function messages()
    {
        return [
            'first_name.required' => 'Nom requis',
            'last_name.required' => 'Nom requis',
            'contact.required' => 'Contact requis',
            'roles.required' => 'Poste requis',
            'roles.min' => 'Vous deviez définir un rôle',
            'contact.phone.required' => 'Téléphone requis',
            'mail.required' => 'Email requis',
            'mail.email' => 'Format email non reconnue',
            'profil_id.required' => 'Profil requis',
            'salaire.numeric' => 'Le salaire doit être un nombre.',
            'start_date.date' => 'La date de début doit être une date valide.',
        ];
    }
}
