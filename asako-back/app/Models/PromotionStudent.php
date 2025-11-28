<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class PromotionStudent extends Pivot
{
    use SoftDeletes;

    protected $table = 'promotion_student';

    public $incrementing = false;
    protected $primaryKey = null;

    protected $fillable = [
        'promotion_id',
        'student_id'
    ];

    protected $casts = [
        'promotion_id' => 'integer',
        'student_id' => 'integer',
    ];
    public $timestamps = true;

    protected $dates = [
        'created_at',
        'updated_at',
        'deleted_at'
    ];

    protected function setKeysForSaveQuery($query)
    {
        return $query
            ->where('promotion_id', $this->getAttribute('promotion_id'))
            ->where('student_id', $this->getAttribute('student_id'));
    }
}