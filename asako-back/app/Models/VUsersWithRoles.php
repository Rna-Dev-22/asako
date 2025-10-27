<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VUsersWithRoles extends Model
{
    use HasFactory;

    public $casts = [
        'contact' => 'array',
        'roles' => 'array',
        'project_id' => 'integer',
        'profil_id' => 'integer',
    ];
}
