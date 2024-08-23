<?php

namespace App\Http\Requests;

use App\Repositories\ClientRepository;
use App\Repositories\UserRepository;
use App\Rules\ClientExistRule;
use App\Rules\SecondaryPhoneValideRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\JsonResponse;

class RegisterRequest extends FormRequest
{

    protected $userRepository;

    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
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
            'mail' => ['required','email','min:6', new ClientExistRule($this->userRepository)],
            'contact' => '',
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
            'password.required' => "Mot de passe requis",
            'password.min' => "Le mot de passe doit être au moins de 8 caractères",
        ];
    }

    public function response(array $errors)
    {
        return response()->json($errors, 422);
    }
}
