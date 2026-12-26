<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProjectUserRole extends Model
{
    use SoftDeletes;

    protected $table = 'project_user_roles';

    public $timestamps = false;

    protected $fillable = ['user_id', 'project_id', 'role_id', 'status', 'start_date'];

    protected $casts = [
        'user_id' => 'int',
        'project_id' => 'int',
        'role_id' => 'int',
        'status' => 'int',
        'start_date' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * L'utilisateur est-il membre du projet (rôle non supprimé) ?
     * Même définition que EnsureProjectAccess et la liste des projets de l'utilisateur.
     */
    public static function isMember(int $userId, int $projectId): bool
    {
        // SoftDeletes exclut déjà les rôles supprimés
        return static::query()->where('user_id', $userId)->where('project_id', $projectId)->exists();
    }

    public function scopeForUserProject($q, int $userId, int $projectId)
    {
        return $q->where('user_id', $userId)->where('project_id', $projectId);
    }

    public function scopeActive($q)
    {
        return $q->where('status', 1)
            ->whereNull('deleted_at');
    }

    /**
     * Scope pour les membres inactifs
     */
    public function scopeInactive($q)
    {
        return $q->where('status', 0);
    }

    /**
     * Helper : savoir si le membre est actif
     */
    public function isActive(): bool
    {
        return $this->status === 1;
    }

    /**
     * Helper : savoir si le membre est inactif
     */
    public function isInactive(): bool
    {
        return $this->status === 0;
    }
}
