<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Profil extends Model
{
    use HasFactory;

    public const PROFIL_ADMIN_ID = 1;
    public const PROFIL_SIMPLE_USER = 2;
}
