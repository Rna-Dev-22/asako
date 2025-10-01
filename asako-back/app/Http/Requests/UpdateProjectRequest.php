<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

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
        return [
            'name' => 'required',
            'description' => '',
            'project_type_id' => 'required|integer|exists:project_types,id',
            'an_bolean_catalogue' => ['sometimes', 'boolean'],
            'catalogue_name' => [
                'sometimes', 
                'nullable',
                'string', 
                'max:100',
        ]
        ];
    }

    public function messages() {
        return [
            'name.required' => 'Le nom du projet est requis',
            'project_type_id.required' => 'Le type de projet est requis',
            'project_type_id.exists' => 'Le type de projet sélectionné est invalide',
        ];
    }
}
