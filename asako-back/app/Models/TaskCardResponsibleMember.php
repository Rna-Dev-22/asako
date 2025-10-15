<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TaskCardResponsibleMember extends Model
{
    use HasFactory, SoftDeletes;

    // Activer les timestamps pour gérer created_at et updated_at automatiquement
    public $timestamps = true;

    public const RESPONSIBLE_PAGINATION = 5;

    protected $table = 'task_card_responsible_members';

    protected $fillable = [
        'task_card_id',
        'user_id',
        'task_column_id',
        'point',
        'created_at',
        'updated_at'
    ];

    protected $dates = ['deleted_at']; 

    protected $casts = [
        'task_card_id'   => 'integer',
        'user_id'        => 'integer',
        'task_column_id' => 'integer',
        'point'          => 'integer',
    ];
    /**
     * Relation avec la carte de tâche
     */
    public function taskCard()
    {
        return $this->belongsTo(TaskCard::class, 'task_card_id');
    }

    /**
     * Relation avec l'utilisateur
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Relation avec la colonne de tâche
     */
    public function taskColumn()
    {
        return $this->belongsTo(TaskColumn::class, 'task_column_id');
    }
}