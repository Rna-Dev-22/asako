<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskResponsibleRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Ajuster selon vos besoins d'autorisation (ex. vérifier si l'utilisateur est authentifié)
    }

    public function rules()
    {
        return [
        'user_id' => 'required|exists:users,id',
        'point' => 'required|integer|between:1,10',
        'created_at' => 'required|date',
        'updated_at' => 'required|date',
        'task_card_id' => 'required|exists:task_cards,id',
        'task_column_id' => 'required|exists:task_columns,id', // Ajouter cette règle
    ];
    }

    public function messages()
    {
        return [
            'user_id.required' => 'L\'identifiant de l\'utilisateur est requis.',
            'user_id.exists' => 'L\'utilisateur spécifié n\'existe pas.',
            'point.required' => 'Les points sont requis.',
            'point.between' => 'Les points doivent être compris entre 1 et 10.',
            'created_at.required' => 'La date de création est requise.',
            'created_at.date' => 'La date de création doit être valide.',
            'updated_at.required' => 'La date de mise à jour est requise.',
            'updated_at.date' => 'La date de mise à jour doit être valide.',
        ];
    }
}