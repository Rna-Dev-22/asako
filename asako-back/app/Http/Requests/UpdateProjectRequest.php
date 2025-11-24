<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProjectRequest extends FormRequest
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
        $projectId = $this->route('id') ?? $this->route('project');
        $userId = $this->user()->id;
        return [
            'name' => 'required',
            'description' => '',
            'nif' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')->ignore($projectId)
                ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                })
            ],
            'stat' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')->ignore($projectId)
                ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                })
            ],
            'rcs' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('projects')->ignore($projectId)
                ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                })
            ],
            'adress' => 'required|string|max:250',
            
            'phone_number' => [
                'required',
                'string',
                'max:30',
                'regex:/^(\s?(?:20|3[2-48])\s?\d{2}\s?\d{3}\s?\d{2}|0(?:20|3[2-48])\s?\d{2}\s?\d{3}\s?\d{2})$/',
                Rule::unique('projects')->ignore($projectId)
                ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                })
            ],
            
            'email' => [
                'required',
                'email',
                'max:250',
                 Rule::unique('projects')->ignore($projectId)
            ],
            'project_type_id' => 'required|integer|exists:project_types,id',
            'an_bolean_catalogue' => ['sometimes', 'boolean'],
            'catalogue_name' => [
                'sometimes', 
                'nullable',
                'string', 
                'max:100',
            ],
        'start_date' => ['sometimes','nullable','date'], 
        ];
    }

    public function messages() {
        return [
            'name.required' => 'Nom du projet est requis',
            'adress.required'=> "L'adresse est requis",
            'nif.unique' => "Ce NIF est déjà utilisé par un autre compte.",
            'stat.unique' => "Ce STAT est déjà utilisé par un autre projet.",
            'rcs.unique' => "Ce RCS est déjà utilisé par un autre projet.",
            'phone_number.required'=> 'Le numero de téléphone est requis',
            'phone_number.regex' => 'Le format du numéro de téléphone est invalide. Utilisez le format local de 10 chiffres (ex: 033 33 333 33 ou 020 00 000 00)',
            'email.required' => "L'email est requis",
            'email.unique' => "L'email est dejà attribué à un autre projet",
            'project_type_id.required' => 'Le type de projet est requis',
            'project_type_id.exists' => 'Le type de projet sélectionné est invalide',
            'start_date.date' => 'La date de début doit être une date valide.',
        ];
    }
}
