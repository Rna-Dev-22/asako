<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'project_id',
        'last_name',
        'first_name',
        'phone',
        'email',
        'birth_date',
        'remark',
        'facebook_name',
        'facebook_link',
    ];

    /**
     * Relation : un étudiant appartient à un projet
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}
