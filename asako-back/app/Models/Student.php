<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\StudentTraining;
use App\Models\PromotionStudent;

class Student extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'project_id',
        'last_name',
        'first_name',
        'phone',
        'is_phone_whatsapp',
        'email',
        'birth_date',
        'remark',
        'facebook_name',
        'facebook_link',
    ];

    protected $casts = [ 
        'project_id' => 'integer',
        'id' => 'integer',
        'is_phone_whatsapp' => 'boolean'
    ];

    /**
     * Relation : un étudiant appartient à un projet
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function payments()
    {
        return $this->hasMany(StudentPayment::class);
    }

    public function trainings()
    {
        return $this->belongsToMany(Training::class, 'student_training', 'student_id', 'training_id')
            ->using(StudentTraining::class)
            ->withPivot(['created_at','updated_at','deleted_at']) 
            ->withTimestamps()
            ->wherePivotNull('deleted_at');
    }

    public function trainingsWithTrashedPivot()
    {
      return $this->belongsToMany(Training::class, 'student_training', 'student_id', 'training_id')
          ->using(StudentTraining::class)
          ->withPivot(['created_at','updated_at','deleted_at'])
          ->withTimestamps();
    }

    public function promotions()
    {
      return $this->belongsToMany(Promotion::class, 'promotion_student', 'student_id', 'promotion_id')
          ->using(PromotionStudent::class)
          ->withPivot(['created_at','updated_at','deleted_at'])
          ->withTimestamps()
          ->wherePivotNull('deleted_at');
    }
}
