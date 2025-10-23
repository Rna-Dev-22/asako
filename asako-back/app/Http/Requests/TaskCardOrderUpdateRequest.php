<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskCardOrderUpdateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'client_id'          => 'sometimes|nullable|exists:shop_clients,id',
            'task_card_id'       => 'sometimes|prohibited',
            'task_column_id'     => 'sometimes|prohibited',
            'client_name'        => 'sometimes|nullable|string|max:100',
            'contact_number'     => 'sometimes|nullable|string|max:50',
            'delivery_date'      => 'sometimes|nullable|date_format:Y-m-d',      
            'delivery_location'  => 'sometimes|nullable|string|max:150',
            'product_type'       => 'sometimes|nullable|string|max:100', 
            'price' => 'sometimes|nullable|numeric|min:0|max:9999999999999.99',
            'is_paid'            => 'sometimes|boolean',
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     */
    public function messages(): array
    {
        return [
            'price.max' => 'Le prix dépasse la limite maximale autorisée.',
            'price.min' => 'Le prix ne peut pas être négatif.',
            'delivery_date.date_format' => 'La date de livraison doit être au format AAAA-MM-JJ.',
            'client_name.max' => 'Le nom du client ne doit pas dépasser 100 caractères.',
            'client_id.exists' => 'Le client sélectionné n\'existe pas.',
            'task_card_id.prohibited' => 'Le champ "task_card_id" ne peut pas être modifié.',
            'task_column_id.prohibited' => 'Le champ "task_column_id" ne peut pas être modifié.',
        ];
    }
}
