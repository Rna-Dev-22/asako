<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderFilterRequest extends FormRequest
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
            'states' => '',
            'client' => '',
            'product' => '',
            'delivery_date' => '',
            'location' => '',
            'member' => '',
            'is_paid' => '',
            'per_page' => '',
            'orders' => '',
        ];
    }
}
