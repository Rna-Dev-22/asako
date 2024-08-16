<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VActiveCashMovement extends Model
{
    use HasFactory;

    public $hidden = [
        'deleted_at'
    ];
}
