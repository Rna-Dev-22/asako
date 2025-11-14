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
            'adress' => 'nullable|string|max:250',
            
            'phone_number' => [
                'required',
                'string',
                'max:30',
                'regex:/^(\+?\d[\d\s-]{4,24})?$/',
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
                ->where(function ($query) use ($userId) {
                        return $query->where('client_id', '!=', $userId);
                })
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
            'name.required' => 'Le nom du projet est requis',
            'adress.required'=> "L'adresse est requis",
            'phone_number.required'=> 'Le numero de téléphone est requis',
            'phone_number.regex' => 'Le numéro de téléphone ne doit contenir que des chiffres, des espaces, des tirets et un "+" au début (ex: +261 33 12 345 67).',
            'email.required' => "L'email est requis",
            'email.unique' => "L'email à dejà été attribué à une autre personne",
            'project_type_id.required' => 'Le type de projet est requis',
            'project_type_id.exists' => 'Le type de projet sélectionné est invalide',
            'start_date.date' => 'La date de début doit être une date valide.',
        ];
    }
}
