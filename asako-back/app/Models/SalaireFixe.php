<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalaireFixe extends Model
{    
    protected $table = 'salaire_fixes';

    protected $fillable = [
        'user_id',
        'project_id',
        'salaire',
    ];
    
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    
    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}
