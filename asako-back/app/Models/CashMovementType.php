<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashMovementType extends Model
{
    use HasFactory;

    public $timestamps = false;

    public $fillable = [
        'name', 'movement', 'project_id'
    ];
}
