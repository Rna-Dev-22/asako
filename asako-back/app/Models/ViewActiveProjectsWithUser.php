<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewActiveProjectsWithUser extends Model
{
    protected $table = 'view_active_projects_with_users';
    
    public $incrementing = false;
    public $timestamps = false;
}
