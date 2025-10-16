<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PasswordReset extends Model
{
    use HasFactory;

    public $timestamps = false;

    public $fillable = [
        'user_id', 'token', 'expires','uid'
    ];
    protected $casts = [
        'user_id'=>'integer',
    ];
}
