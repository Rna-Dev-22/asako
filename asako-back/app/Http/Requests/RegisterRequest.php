<?php

namespace App\Http\Requests;

use App\Repositories\ClientRepository;
use App\Rules\ClientExistRule;
use App\Rules\SecondaryPhoneValideRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\JsonResponse;

class RegisterRequest extends FormRequest
{

    protected $clientRepository;

    public function __construct(ClientRepository $clientRepository)
    {
        $this->clientRepository = $clientRepository;
    }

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
     * Règles Appliqué à RegisterRequest
     *
     * @return array
     */
    public function rules()
    {
        return [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'mail' => ['required','email','min:6', new ClientExistRule($this->clientRepository)],
            'primary_phone' => ['required', 'regex:/^(020|032|033|034|037|038)\d{7}$/'],
            'secondary_phone' => [new SecondaryPhoneValideRule()],
            'password' => 'required|min:8',
        ];
    }

    public function messages()
    {
        return [
            'first_name.required' => "Nom requis",
            'last_name.required' => "Prénom requis",
            'mail.required' => "Email requis",
            'mail.email' => "Format non valide",
            'primary_phone.required' => "Téléphone principale requis",
            'primary_phone.regex' => "Format de téléphone non valide",
            'password.required' => "Mot de passe requis",
            'password.min' => "Le mot de passe doit être au moins de 8 caractères",
        ];
    }

    public function response(array $errors)
    {
        return response()->json($errors, 422);
    }
}
