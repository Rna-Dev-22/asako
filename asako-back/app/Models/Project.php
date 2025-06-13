<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'client_id', 'name', 'project_type_id', 'description', 'deleted_at'
    ];

    protected $hidden = [
        'deleted_at'
    ];

    public function type(){
        return $this->belongsTo(ProjectType::class, 'project_type_id');
    }
}
