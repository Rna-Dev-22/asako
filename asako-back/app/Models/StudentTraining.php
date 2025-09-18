<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class StudentTraining extends Pivot
{
    use SoftDeletes;

    protected $table = 'student_training';

    public $incrementing = false;
    protected $primaryKey = null;

    protected $fillable = ['student_id', 'training_id'];
    public $timestamps = true;

    protected $dates = ['created_at', 'updated_at', 'deleted_at'];

    protected function setKeysForSaveQuery($query)
    {
        return $query
            ->where('student_id', $this->getAttribute('student_id'))
            ->where('training_id', $this->getAttribute('training_id'));
    }
}
