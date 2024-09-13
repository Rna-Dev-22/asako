<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskCardAttachment extends Model
{
    use HasFactory;

    public $fillable = [
        'user_id', 'task_card_id', 'attachment', 'filename' , 'send_at', 'deleted_at'
    ];

    public $timestamps = false;
}
