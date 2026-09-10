<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;

    public final const NOTIFICATION_PAGINATION = 7;

    public $timestamps = false;

    protected $fillable = [
        'user_id', 'title', 'body', 'is_read', 'project_id', 'created_at'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
