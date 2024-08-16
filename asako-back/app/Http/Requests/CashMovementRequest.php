<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CashMovementRequest extends FormRequest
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
            'member_id' => 'required',
            'cash_register_id' => 'required',
            'cash_movement_type_id' => 'required',
            'movement_date' => 'required',
            'product' => 'required',
            'supplier_id' => 'required',
            'quantity' => 'required',
            'unit_price' => 'required'
        ];
    }
}
