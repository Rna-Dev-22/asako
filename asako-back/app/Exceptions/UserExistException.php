<?php

namespace App\Exceptions;

use Exception;

class UserExistException extends Exception
{
    
    public function __construct()
    {
        parent::__construct("L'utilisateur est déjà inscrit", 409);
    }
}
