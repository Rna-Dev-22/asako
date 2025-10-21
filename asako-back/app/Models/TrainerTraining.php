<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class TrainerTraining extends Pivot
{
    use SoftDeletes;

    protected $table = 'trainer_training';

    public $incrementing = false;
    protected $primaryKey = null;

    protected $fillable = ['user_id', 'training_id'];
    public $timestamps = true;

    protected $dates = ['created_at', 'updated_at', 'deleted_at'];

    /**
     * Surcharge pour sauvegarde avec composite key
     */
    protected function setKeysForSaveQuery($query)
    {
        return $query
            ->where('user_id', $this->getAttribute('user_id'))
            ->where('training_id', $this->getAttribute('training_id'));
    }
}