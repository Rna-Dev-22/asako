<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RemunerationFixeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'salaire_mensuel' => ['required','numeric','min:0'],
            'primes'          => ['nullable','numeric','min:0'],
            'penalite'        => ['nullable','numeric','min:0'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($v) {
            $sm  = (float)($this->input('salaire_mensuel', 0));
            $pr  = (float)($this->input('primes', 0));
            $pen = (float)($this->input('penalite', 0));

            $total = $sm + $pr - $pen;

            if ($total < 0) {
                $v->errors()->add('salaire_total', 'Le salaire total ne peut pas être négatif.');
            }
        });
    }
}
