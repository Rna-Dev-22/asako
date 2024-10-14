<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;

    public final const NOTIFICATION_PAGINATION = 20;

    public $timestamps = false;

    protected $fillable = [
        'user_id', 'title', 'body', 'is_read', 'project_id'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
