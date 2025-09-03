<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Training extends Model
{
    use SoftDeletes;

    protected $table = 'training';

    protected $fillable = [
        'project_id',
        'nom',
        'description',
        'duree_seance',
        'duree_formation',
        'rentre',           
        'prix',             
        'avantages',
        'training_type_id'
    ];

    protected $dates = ['deleted_at', 'rentre'];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function training_type()
    {
        return $this->belongsTo(TrainingType::class, 'training_type_id');
    }

    public function getTypeNameAttribute()
    {
        return $this->training_type ? $this->training_type->nom_type : null;
    }
}
