<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany; 

class TaskColumn extends Model
{
    use HasFactory;

    public $fillable = [
        'title', 'project_id', 'position', 'deleted_at'
    ];

    public $timestamps = false;

    /**
     * Relation : cette colonne appartient à un projet.
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Relation : cette colonne contient plusieurs cartes (tâches).
     */
    public function taskCards(): HasMany
    {
        return $this->hasMany(TaskCard::class);
    }
}
