<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskCardPeriodeRequest extends FormRequest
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
            'start_date' => '',
            'due_date' => 'required_with:due_time|after_or_equal:today|date_format:d/m/Y',
            'due_time' => 'required_with:due_date'
        ];
    }

    public function messages ()
    {
        return [
            'due_time.required_with' => 'Heure nécessaire',
            'due_date.required_with' => 'Date nécessaire',
            'due_date.after_or_equal' => 'La date ne peut pas être passé',
        ];
    }
}
