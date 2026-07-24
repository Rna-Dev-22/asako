<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FiltreredCashMovementRequest extends FormRequest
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
            'end_date' => '',
            'cash_registers' => 'array',
            'cash_movement_types' => 'array',
            'members' => 'array',
            'suppliers' => 'array',
            'product' => 'nullable|string',
        ];
    }
}
