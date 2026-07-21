<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Promotion extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'promotions';

    protected $fillable = [
        'training_id',
        'nom',
        'rentree',
        'prix',
    ];

    protected $casts = [
        'rentree' => 'date',
        'id' => 'integer',
        'training_id' => 'integer',
        'prix' => 'integer',
    ];

    public function training()
    {
        return $this->belongsTo(Training::class);
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'promotion_student', 'promotion_id', 'student_id')
            ->using(PromotionStudent::class)
            ->withPivot(['created_at', 'updated_at', 'deleted_at'])
            ->withTimestamps()
            ->wherePivotNull('deleted_at');
    }

    public function studentsWithTrashedPivot()
    {
        return $this->belongsToMany(Student::class, 'promotion_student', 'promotion_id', 'student_id')
            ->using(PromotionStudent::class)
            ->withPivot(['created_at', 'updated_at', 'deleted_at'])
            ->withTimestamps();
    }
}