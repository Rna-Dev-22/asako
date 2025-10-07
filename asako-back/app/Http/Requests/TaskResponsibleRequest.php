<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskResponsibleRequest extends FormRequest
{

    public function rules()
    {
        return [
        'user_id' => 'required|exists:users,id',
        'point' => 'required|integer|min:1',
        'created_at' => 'nullable|date',
        'updated_at' => 'nullable|date',
        'task_card_id' => 'required|exists:task_cards,id',
        'task_column_id' => 'required|exists:task_columns,id',
    ];
    }

    public function messages()
    {
        return [
            'user_id.required' => 'L\'identifiant de l\'utilisateur est requis.',
            'user_id.exists'=> 'L\'utilisateur spécifié n\'existe pas.',
            'point.required' => 'Les points sont requis.',
            'point.min' => 'Les points doivent être au moins 1.',
            'point.integer' => 'Les points doivent être un nombre entier.',
            'created_at.date' => 'La date d\'exécution doit être une date valide.',
            'updated_at.date' => 'La date de mise à jour doit être une date valide.',
            'task_card_id.required' => 'La carte de tâche est requise.',
            'task_card_id.exists' => 'La carte spécifiée est introuvable.',
            'task_column_id.required' => 'La colonne de tâche est requise.',
            'task_column_id.exists'=> 'La colonne spécifiée est introuvable.',
        ];
    }
}