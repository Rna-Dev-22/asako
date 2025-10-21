<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RemunerationFixe extends Model
{
    use HasFactory;

    protected $table = 'remunerations_fixes';

    protected $fillable = [
        'user_id',
        'project_id',
        'year',
        'month',
        'salaire',
        'prime',
        'penalite',
        'salaire_total',
        'status',
        'cash_movement_id'
    ];

    protected $casts = [
        'status' => 'boolean',
        'year'   => 'integer',
        'month'  => 'integer',
        'user_id' => 'integer',
    ];

    public function user()      { return $this->belongsTo(User::class); }
    public function project()   { return $this->belongsTo(Project::class); }

    public function cashMovement()
    {
        return $this->belongsTo(CashMovement::class, 'cash_movement_id');
    }
}
