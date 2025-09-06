<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FilterMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Ajuste si tu veux restreindre par permission/projet
        return true;
    }

    protected function prepareForValidation(): void
    {
        $input = $this->all();

        // alias "search" -> "name" si "name" absent
        if (!isset($input['name']) && isset($input['search'])) {
            $input['name'] = $input['search'];
        }

        // alias "profil" -> "profils[]"
        if (isset($input['profil']) && !isset($input['profils'])) {
            // autoriser string ou array
            $input['profils'] = is_array($input['profil']) ? $input['profil'] : [$input['profil']];
        }

        // alias "role" -> "roles[]"
        if (isset($input['role']) && !isset($input['roles'])) {
            $input['roles'] = is_array($input['role']) ? $input['role'] : [$input['role']];
        }

    
        foreach (['profils', 'roles'] as $arrKey) {
            if (isset($input[$arrKey]) && !is_array($input[$arrKey])) {                
                $input[$arrKey] = preg_split('/\s*,\s*/', (string) $input[$arrKey], -1, PREG_SPLIT_NO_EMPTY);
            }
        }

        if (isset($input['profils']) && is_array($input['profils'])) {
            $input['profils'] = array_values(
                array_filter(
                    array_map(static fn($v) => is_numeric($v) ? (int)$v : null, $input['profils']),
                    static fn($v) => $v !== null
                )
            );
        }

        if (isset($input['roles']) && is_array($input['roles'])) {
            $input['roles'] = array_values(
                array_filter(
                    array_map(static fn($v) => is_numeric($v) ? (int)$v : null, $input['roles']),
                    static fn($v) => $v !== null
                )
            );
        }

        // Cast numériques utiles
        foreach (['year','month','page','per_page'] as $numKey) {
            if (isset($input[$numKey]) && $input[$numKey] !== '') {
                $input[$numKey] = is_numeric($input[$numKey]) ? (int) $input[$numKey] : null;
            }
        }

        // Bornes pour per_page (optionnel)
        if (isset($input['per_page']) && $input['per_page'] !== null) {
            $input['per_page'] = max(1, min((int)$input['per_page'], 100));
        }

        $this->replace($input);
    }

    public function rules(): array
    {
        return [
            // Recherche texte (prénom/nom)
            'name'      => ['nullable', 'string'],

            // Profils (tableau d'entiers)
            'profils'   => ['nullable', 'array'],
            'profils.*' => ['integer'],

            // Rôles (tableau d'entiers)
            'roles'     => ['nullable', 'array'],
            'roles.*'   => ['integer'],

            // Période
            'year'      => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'month'     => ['nullable', 'integer', 'between:1,12'],

            // Pagination
            'page'      => ['nullable', 'integer', 'min:1'],
            'per_page'  => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'profils.*.integer' => 'Chaque profil doit être un identifiant numérique.',
            'roles.*.integer'   => 'Chaque rôle doit être un identifiant numérique.',
            'month.between'     => 'Le mois doit être compris entre 1 et 12.',
        ];
    }
}
