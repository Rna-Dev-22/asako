<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class FacebookActivity extends Model
{
    use HasFactory;

    // Colonnes modifiables en masse
    protected $fillable = [
        'client_id',
        'facebook_user_id',
        'post_id',
        'type',           // 'reaction' | 'comment'
        'reaction_type',  // LIKE, LOVE...
        'comment',
        'created_at_fb',
    ];

    // Conversion automatique des dates
    protected $casts = [
        'created_at_fb' => 'datetime:Y-m-d H:i:s',
    ];

    // Relation avec le client Asa'ko
    public function client()
    {
        return $this->belongsTo(\App\Models\ShopClient::class, 'client_id');
    }

    // Accesseur : URL directe du post
    public function getPostUrlAttribute(): string
    {
        return "https://www.facebook.com/{$this->post_id}";
    }

    // Accesseur : emoji + libellé
    public function getReactionLabelAttribute(): string
    {
        return match (strtoupper($this->reaction_type ?? '')) {
            'LIKE'  => 'J’aime',
            'LOVE'  => 'J’adore',
            'HAHA'  => 'Haha',
            'WOW'   => 'Waouh',
            'SAD'   => 'Triste',
            'ANGRY' => 'Grr',
            default => 'Réaction'
        };
    }

    // Scope : uniquement les réactions
    public function scopeReactions($query)
    {
        return $query->where('type', 'reaction');
    }

    // Scope : uniquement les commentaires
    public function scopeComments($query)
    {
        return $query->where('type', 'comment');
    }
}