<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\StudentTraining;
use App\Models\TrainerTraining;
use App\Models\Promotion;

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

    protected $casts = [ 
        'project_id' => 'integer',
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
    
    public function payments()
    {
        return $this->hasMany(StudentPayment::class);
    }
    
    public function students()
    {
      return $this->belongsToMany(Student::class, 'student_training', 'training_id', 'student_id')
          ->using(StudentTraining::class)
          ->withPivot(['created_at','updated_at','deleted_at'])
          ->withTimestamps()
          ->wherePivotNull('deleted_at');
    }

    public function studentsWithTrashedPivot()
    {
      return $this->belongsToMany(Student::class, 'student_training', 'training_id', 'student_id')
          ->using(StudentTraining::class)
          ->withPivot(['created_at','updated_at','deleted_at'])
          ->withTimestamps();
    }

    public function trainers()
    {
        return $this->belongsToMany(User::class, 'trainer_training', 'training_id', 'user_id')
            ->using(TrainerTraining::class)
            ->withPivot(['created_at','updated_at','deleted_at'])
            ->withTimestamps()
            ->wherePivotNull('deleted_at');
    }

    public function trainersWithTrashedPivot()
    {
        return $this->belongsToMany(User::class, 'trainer_training', 'training_id', 'user_id')
            ->using(TrainerTraining::class)
            ->withPivot(['created_at','updated_at','deleted_at'])
            ->withTimestamps();
    }

    public function trainersWhoAreTrainersRoleOnly()
    {
        return $this->trainers()
            ->whereHas('roles', fn($q) => $q->where('roles.id', 5));
    }

    public function promotions()
    {
        return $this->hasMany(Promotion::class);
    }
}
