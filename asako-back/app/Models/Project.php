<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{

    public const TYPE_FORMATION = 1;
    public const TYPE_BOUTIQUE = 2;

    use HasFactory;

    public $timestamps = false;
    protected $fillable = [
        'client_id', 'name', 'project_type_id', 'description',
        'an_bolean_catalogue','show_oos',
        'catalogue_name',      
        'remuneration_type_id', 'deleted_at',
        'nif', 'stat', 'rcs', 'adress','phone_number', 'email',
        'allowed_cash_movement_profiles'
    ];

    protected $casts = [
        'id' => 'integer',
        'project_type_id' => 'integer',
        'remuneration_type_id' => 'integer',
        'an_bolean_catalogue' => 'integer',
        'client_id' => 'integer',
        'show_oos'  => 'integer',
         'allowed_cash_movement_profiles' => 'array',
    ];

    protected $hidden = [
        'deleted_at'
    ];

    public function type(){
        return $this->belongsTo(ProjectType::class, 'project_type_id');
    }
    public function remunerationType() {
        return $this->belongsTo(\App\Models\RemunerationType::class, 'remuneration_type_id');
    }

    public static function getTypeNames(): array
    {
        return [
            self::TYPE_FORMATION => 'FORMATION',
            self::TYPE_BOUTIQUE => 'BOUTIQUE',
        ];
    }
    
    public function users()
    {
        return $this->belongsToMany(User::class, 'project_user_profils', 'project_id', 'user_id')
                    ->withTimestamps();
    }

}
