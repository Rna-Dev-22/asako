<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskColumn extends Model
{
    use HasFactory;

    public $fillable = [
        'title', 'project_id', 'position', 'deleted_at'
    ];

    public $timestamps = false;
}
