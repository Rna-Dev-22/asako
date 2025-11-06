<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FacebookMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'facebook_user_id',
        'facebook_page_id',
        'conversation_id',
        'message',
        'sender_type',
        'status',
        'created_time',
    ];

    protected $casts = [
        'created_time' => 'datetime',
    ];

    /**
     * Un message appartient à un utilisateur
     */
    public function user()
{
    return $this->belongsTo(FacebookUser::class, 'facebook_user_id');
}

public function page()
{
    return $this->belongsTo(FacebookPage::class, 'facebook_page_id');
}
public function senderFB()
{
    return $this->belongsTo(FacebookUser::class, 'sender_id', 'facebook_id');
}

}
