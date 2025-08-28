<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateProjectRequest extends FormRequest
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
     * Obtenir les règles de validation pour la création d'un projet
     *
     * @return array
     */
    public function rules()
    {
        return [
            'name' => 'required',
            'description' => 'required',
            'project_type_id' => 'required',
            'remuneration_type_id' => 'required','integer','exists:remuneration_types,id',
        ];
    }

    public function messages() {
        return [
            'client_id.required' => 'Identifiant du client nécessaire',
            'name.required' => 'Nom du projet manquant',
            'description.required' => 'Description du projet nécessaire',
            'project_type_id.required' => 'Le type du projet est nécessaire',
        ];
    }

    public function message() {
        return 'Les données fournies ne correspondent pas';
    }
}
