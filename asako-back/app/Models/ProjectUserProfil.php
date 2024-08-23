<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectUserProfil extends Model
{
    use HasFactory;

    public $fillable = [
        'user_id', 'profil_id', 'project_id', 'deleted_at'
    ];

    public $hidden = [
        'deleted_at'
    ];

    public $timestamps = false;

    protected function setKeysForSaveQuery($query)
    {
        return $query->where('user_id', $this->getAttribute('user_id'))
                     ->where('project_id', $this->getAttribute('project_id'));
    }
}
