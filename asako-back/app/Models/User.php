<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Tymon\JWTAuth\Contracts\JWTSubject;
use App\Models\Profil;
use App\Models\Role;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\TrainerTraining;
use App\Models\Training; 

class User extends Authenticatable implements JWTSubject
{
    use HasApiTokens, HasFactory, Notifiable;

    public const USER_PAGINATION = 10;
    public $timestamps = false;

    const ROLE_ADMIN = 'admin';
    const ROLE_CUSTOMER = 'customer';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'mail',
        'contact',
        'password',
        'role',
        'fcm_token',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'contact' => 'array',
    ];

        /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [];
    }

    /**
     * Specifies the user's FCM token
     *
     * @return string|array
     */
    public function routeNotificationForFcm()
    {
        return $this->fcm_token;
    }
    /**
     * Relation avec les cartes de tâches
     */
    public function taskCardResponsibleMembers()
    {
        return $this->hasMany(\App\Models\TaskCardResponsibleMember::class, 'user_id');
    }

      public function profil(): BelongsToMany
    {
        return $this->belongsToMany(\App\Models\Profil::class, 'project_user_profils', 'user_id', 'profil_id')
            ->withPivot(['project_id', 'deleted_at']);
           
    }
    /**
     * Rôles de l'utilisateur par projet (pivot: project_user_roles).
     * Filtre par défaut les pivots soft-supprimés (deleted_at IS NULL).
     */
     public function roles(): BelongsToMany
{
    return $this->belongsToMany(\App\Models\Role::class, 'project_user_roles', 'user_id', 'role_id')
        ->withPivot(['project_id', 'deleted_at', 'start_date'])
        ->wherePivotNull('deleted_at');
}


    /**
     * Rôles dans un projet donné (tient compte du filtre deleted_at).
     */
    public function rolesInProject(int $projectId): BelongsToMany
    {
        return $this->roles()->wherePivot('project_id', $projectId);
    }

    /**
     * Profil dans un projet donné (retourne le premier si unique).
     */
    public function profilInProject(int $projectId): ?\App\Models\Profil
    {
        return $this->profil()->wherePivot('project_id', $projectId)->first();
    }
    /**
     * Vérifie si l'utilisateur possède un rôle (id ou nom) dans un projet.
     */
    public function hasRoleInProject(int $projectId, $roleIdOrName): bool
    {
        $q = $this->rolesInProject($projectId);

        if (is_numeric($roleIdOrName)) {
            $q->where('roles.id', (int)$roleIdOrName);
        } else {
            $q->where('roles.name', (string)$roleIdOrName);
        }

        return $q->exists();
    }

    /**
     * (Optionnel) Nom complet en accessoire.
     */
    public function getFullNameAttribute(): string
    {
        return trim(($this->first_name ?? '') . ' ' . ($this->last_name ?? ''));
    }

    /**
     * Formations pour lesquelles cet utilisateur est formateur.
     */
    public function trainingsAsTrainer(): BelongsToMany
    {
        return $this->belongsToMany(Training::class, 'trainer_training', 'user_id', 'training_id')
            ->using(TrainerTraining::class)
            ->withPivot(['created_at','updated_at','deleted_at','status', 'start_date'])
            ->withTimestamps()
            ->wherePivotNull('deleted_at');
    }

    public function trainingsAsTrainerWithTrashedPivot(): BelongsToMany
    {
        return $this->belongsToMany(Training::class, 'trainer_training', 'user_id', 'training_id')
            ->using(TrainerTraining::class)
            ->withPivot(['created_at','updated_at','deleted_at'])
            ->withTimestamps();
    }
}
