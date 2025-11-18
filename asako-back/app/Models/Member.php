<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    use HasFactory;

    public const MEMBER_PAGINATION = 10;
    
    public $timestamps = false;

    public $fillable = [
        'name', 'contact', 'project_id', 'deleted_at','start_date'
    ];

    public $casts = [
        'roles' => 'array',
        'contact' => 'array'
    ];

    public $hidden = [
        'deleted_at'
    ];
}
