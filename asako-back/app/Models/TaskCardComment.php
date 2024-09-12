<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskCardComment extends Model
{
    use HasFactory;

    public $timestamps = false;

    public $fillable = [
        'comment', 'user_id', 'task_card_id', 'send_at', 'deleted_at'
    ];
}
