<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskCardOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'task_card_id'   => 'required|exists:task_cards,id',
            'task_column_id' => 'required|exists:task_columns,id',
            'client_name'    => 'sometimes|nullable|string|max:100',
            'is_paid'        => 'sometimes|boolean',
        ];
    }
}
