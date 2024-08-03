<?php

namespace App\Rules;

use App\Models\Client;
use App\Repositories\ClientRepository;
use Illuminate\Contracts\Validation\Rule;

class ClientExistRule implements Rule
{
    protected $repository;
    /**
     * Create a new rule instance.
     *
     * @return void
     */
    public function __construct(ClientRepository $repository)
    {
        //
        $this->repository = $repository;
    }

    /**
     * Determine if the validation rule passes.
     *
     * @param  string  $attribute
     * @param  mixed  $value
     * @return bool
     */
    public function passes($attribute, $value)
    {
        return $this->repository->findByMail($value) === null;
    }

    /**
     * Get the validation error message.
     *
     * @return string
     */
    public function message()
    {
        return 'L\'email est déjà pris';
    }
}
