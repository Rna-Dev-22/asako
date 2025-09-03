<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VProjectsWithUserProfil extends Model
{
    use HasFactory;

    protected $casts = [
        'id' => 'integer',
        'client_id' => 'integer',
        'profil_id' => 'integer',
        'user_id' => 'integer',
    ];
}
