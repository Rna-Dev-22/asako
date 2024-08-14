<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VMemberWithRoles extends Model
{
    use HasFactory;

    public $casts = [
        'contact' => 'array',
        'roles' => 'array'
    ];
}
