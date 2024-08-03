<?php

namespace App\Rules;

use Illuminate\Contracts\Validation\Rule;

class SecondaryPhoneValideRule implements Rule
{
    /**
     * Create a new rule instance.
     *
     * @return void
     */
    public function __construct()
    {
        //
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
        if (empty($value)) {
            return true;
        }

        $pattern = '/^(020|032|033|034|037|038)\d{7}$/';

        return preg_match($pattern, $value);
    }

    /**
     * Get the validation error message.
     *
     * @return string
     */
    public function message()
    {
        return 'Téléphone secondaire non valide';
    }
}
