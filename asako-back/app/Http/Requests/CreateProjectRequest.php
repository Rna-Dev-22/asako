<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
        $userId = $this->user()->id;
        return [
            'name' => 'required',
            'description' => 'required|string',
            'project_type_id' => 'required',
            'remuneration_type_id' => 'nullable','integer','exists:remuneration_types,id',
            'nif' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')
                    ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                    })
            ],
            'stat' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')
                    ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                    })
            ],
            'rcs' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')
                    ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                    })
            ],
            'adress'=> 'nullable|string|max:250',
            'phone_number' => [
                'nullable',
                'string',
                'max:20',
                'regex:/^(\s?(?:20|3[2-48])\s?\d{2}\s?\d{3}\s?\d{2}|0(?:20|3[2-48])\s?\d{2}\s?\d{3}\s?\d{2})$/',
            ],
            'email' => [
                'nullable',
                'email',
                'max:250',
            ]
        ];
    }

    public function messages() {
        return [
            'client_id.required' => 'Identifiant du client nécessaire',
            'name.required' => 'Nom du projet manquant',
            'description.required' => 'Description du projet nécessaire',
            'project_type_id.required' => 'Le type du projet est nécessaire',
            'nif.unique' => "Ce NIF est déjà utilisé par un autre compte.",
            'stat.unique' => "Ce STAT est déjà utilisé par un autre projet.",
            'rcs.unique' => "Ce RCS est déjà utilisé par un autre projet.",
            'phone_number.regex' => 'Le format du numéro de téléphone est invalide. Utilisez le format local de 10 chiffres (ex: 033 33 333 33 ou 020 00 000 00)',
            'email.email' => "Le format de l'email est invalide",
        ];
    }

    public function message() {
        return 'Les données fournies ne correspondent pas';
    }
}
