<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FacebookPage extends Model
{
    use HasFactory;

    protected $fillable = [
        'page_id',
        'name',
        'access_token',
        'project_id',
        'metadata',
        'is_connected',
    ];

    protected $casts = [
        'is_connected' => 'boolean',
        'metadata' => 'array',
    ];

    /**
     * Une Page a plusieurs messages
     */
    public function messages()
    {
        return $this->hasMany(FacebookMessage::class, 'facebook_page_id');
    }

    /**
     * Relier la page à un projet
     */
    public function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
