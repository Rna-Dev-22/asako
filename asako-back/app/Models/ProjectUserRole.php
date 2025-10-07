<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectUserRole extends Model
{
    use HasFactory;


    public $timestamps = false;

    public $fillable = [
        'user_id', 'project_id', 'role_id', 'deleted_at'
    ];
}
