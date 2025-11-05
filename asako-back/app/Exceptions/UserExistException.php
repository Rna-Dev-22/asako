<?php

namespace App\Exceptions;

use Exception;

class UserExistException extends Exception
{
    
    public function __construct()
    {
        parent::__construct("Cet email est deja utilisé dans le projet", 409);
    }
}
