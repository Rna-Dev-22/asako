<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewActiveProjectsWithUser extends Model
{
    protected $table = 'view_active_projects_with_users';

    protected $casts = [
        'id' => 'integer',
        'profil_id' => 'integer',
        'user_id' => 'integer',
    ];
    
    public $incrementing = false;
    public $timestamps = false;
}
