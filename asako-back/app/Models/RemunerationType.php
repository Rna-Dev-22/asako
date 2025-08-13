<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RemunerationType extends Model
{
    use HasFactory;

    protected $table = 'remuneration_type';
    public $timestamps = false;

    protected $fillable = [
        'name'
    ];
    
    public const FIXE = 1;
    public const VARIABLE = 2;
}

