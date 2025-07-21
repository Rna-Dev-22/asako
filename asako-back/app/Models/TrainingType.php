<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TrainingType extends Model
{
    use SoftDeletes;

    protected $table = 'training_types';

    protected $fillable = ['nom_type'];

    public function trainings()
    {
        return $this->hasMany(Training::class, 'training_type_id');
    }
}