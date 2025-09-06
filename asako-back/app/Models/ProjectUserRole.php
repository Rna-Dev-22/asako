<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProjectUserRole extends Model
{
    use SoftDeletes;

    protected $table = 'project_user_roles';
    public $timestamps = false;

    protected $fillable = ['user_id', 'project_id', 'role_id'];

    protected $casts = [
        'user_id'    => 'int',
        'project_id' => 'int',
        'role_id'    => 'int',
        'deleted_at' => 'datetime',
    ];

    public function scopeForUserProject($q, int $userId, int $projectId)
    {
        return $q->where('user_id', $userId)->where('project_id', $projectId);
    }

    public function scopeActive($q)
    {
        return $q->whereNull('deleted_at');
    }
}
