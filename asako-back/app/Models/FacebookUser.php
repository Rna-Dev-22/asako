<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FacebookUser extends Model
{
    use HasFactory;

    protected $fillable = [
        'facebook_id',
        'nom',
        'prenom',
        'email',
        'telephone',
        'adresse',
        'last_message_at',
        'profile_pic',
        'client_id',
    ];

    protected $casts = [
        'last_message_at' => 'datetime',
    ];

    /**
     * Un utilisateur a plusieurs messages
     */
    public function messages()
    {
    return $this->hasMany(FacebookMessage::class, 'facebook_user_id');
    }

    public function messagesFromFB()
    {
    return $this->hasMany(FacebookMessage::class, 'sender_id', 'facebook_id');
    }

    // Relation optionnelle vers shop_clients (Asa'ko client)
    public function client()
    {
        return $this->belongsTo(\App\Models\ShopClient::class, 'client_id');
    }
}
